import { NextRequest, NextResponse } from "next/server";
import { getApiContext, unauthorized, upsertLeads } from "@/lib/api-helpers";
import { isPlacesConfigured, searchAllPlaces } from "@/lib/places";
import { generateMockLeads } from "@/lib/mock";

export const dynamic = "force-dynamic";

/**
 * POST /api/search — { niche, city, maxResults? }
 * Busca empresas no Google Maps via Places API oficial (Text Search + Details).
 * Sem GOOGLE_PLACES_API_KEY, responde em MODO MOCK com leads de exemplo.
 * Salva a busca em `searches` e os leads em `leads` (dedup por place_id).
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const niche = String(body.niche || "").trim();
  const city = String(body.city || "").trim();
  const maxResults = Math.max(1, Math.min(Number(body.maxResults) || 20, 60));

  if (!niche || !city) {
    return NextResponse.json({ error: "Informe o nicho e a cidade." }, { status: 400 });
  }

  const ctx = await getApiContext();
  if (ctx.configured && !ctx.user) {
    return NextResponse.json(unauthorized(), { status: 401 });
  }

  const mock = !isPlacesConfigured();
  let leads;
  try {
    leads = mock
      ? generateMockLeads(niche, city, Math.min(maxResults, 8))
      : await searchAllPlaces(
          niche,
          city,
          process.env.GOOGLE_PLACES_API_KEY as string,
          maxResults
        );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Falha na busca." },
      { status: 502 }
    );
  }

  let searchId: string | null = null;
  let saved = 0;
  if (ctx.admin && ctx.user) {
    try {
      const { data: search, error: searchError } = await ctx.admin
        .from("searches")
        .insert({
          user_id: ctx.userId,
          niche,
          city,
          filters: { maxResults, mock },
          total: leads.length,
        })
        .select("id")
        .single();
      if (searchError) throw searchError;
      searchId = search.id as string;
      saved = await upsertLeads(ctx.admin, ctx.userId, searchId, leads);
    } catch (err) {
      // A busca funcionou, mas o salvamento falhou: devolve os leads mesmo assim.
      return NextResponse.json({
        mock,
        searchId: null,
        total: leads.length,
        saved: 0,
        warning: `Busca OK, mas não consegui salvar no banco: ${
          err instanceof Error ? err.message : "erro desconhecido"
        }`,
        leads,
      });
    }
  }

  return NextResponse.json({
    mock,
    message: mock
      ? "Modo MOCK: configure GOOGLE_PLACES_API_KEY no .env.local para buscar dados reais."
      : undefined,
    searchId,
    total: leads.length,
    saved,
    leads,
  });
}
