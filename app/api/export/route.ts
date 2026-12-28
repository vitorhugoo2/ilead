import { NextRequest, NextResponse } from "next/server";
import { getApiContext } from "@/lib/api-helpers";
import { csvFileName, leadsToCsv } from "@/lib/csv";
import { getDemoLeads } from "@/lib/mock";
import type { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/export?format=csv&search_id=
 * Exporta os leads em CSV: name,phone,city,website,url,capturedAt,updatedAt,email,rating.
 * Nome do arquivo: `<busca> - <AAAA-MM-DD>.csv`.
 * Sem Supabase configurado, exporta os leads de demonstração.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const format = params.get("format") || "csv";
  const searchId = params.get("search_id") || undefined;

  if (format !== "csv") {
    return NextResponse.json({ error: "Formato não suportado. Use format=csv." }, { status: 400 });
  }

  const ctx = await getApiContext();

  let leads: Lead[] = [];
  let label = "leads";

  if (ctx.admin && ctx.user) {
    let query = ctx.admin
      .from("leads")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("captured_at", { ascending: false })
      .limit(5000);
    if (searchId) query = query.eq("search_id", searchId);
    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    leads = (data ?? []) as Lead[];

    if (searchId) {
      const { data: search } = await ctx.admin
        .from("searches")
        .select("niche,city")
        .eq("id", searchId)
        .single();
      if (search) label = `${search.niche} em ${search.city}`;
    }
  } else {
    const now = new Date().toISOString();
    leads = getDemoLeads().map((mock, i) => ({
      id: `demo-${i}`,
      user_id: "demo",
      search_id: null,
      place_id: mock.place_id,
      name: mock.name,
      phone: mock.phone ?? null,
      city: mock.city ?? null,
      website: mock.website ?? null,
      url: mock.url ?? null,
      rating: mock.rating ?? null,
      user_ratings_total: mock.user_ratings_total ?? null,
      email: null,
      instagram: null,
      linkedin: null,
      whatsapp_validated: false,
      status: "novo",
      notes: "",
      captured_at: now,
      updated_at: now,
    }));
    label = "leads-demonstracao";
  }

  const csv = leadsToCsv(leads);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csvFileName(label)}"`,
    },
  });
}
