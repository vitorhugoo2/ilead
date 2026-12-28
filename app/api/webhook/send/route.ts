import { NextRequest, NextResponse } from "next/server";
import { getApiContext, loadWorkspaceSettings, unauthorized } from "@/lib/api-helpers";
import type { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/webhook/send — { leadIds?: string[], searchId?: string }
 * Envia {"leads": [...]} ao webhook configurado em workspace_settings
 * (Authorization: Bearer <token>), com timeout de 60 s.
 * Sem leadIds/searchId, envia todos os leads do usuário.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const leadIds = Array.isArray(body.leadIds) ? (body.leadIds as string[]) : [];
  const searchId = typeof body.searchId === "string" ? body.searchId : undefined;

  const ctx = await getApiContext();
  if (ctx.configured && !ctx.user) {
    return NextResponse.json(unauthorized(), { status: 401 });
  }
  if (!ctx.admin || !ctx.user) {
    return NextResponse.json(
      { error: "Configure o Supabase para enviar o webhook." },
      { status: 503 }
    );
  }

  const settings = await loadWorkspaceSettings(ctx.admin, ctx.userId);
  if (!settings?.webhook_url) {
    return NextResponse.json(
      { error: "Webhook não configurado. Preencha a URL em /configuracoes." },
      { status: 400 }
    );
  }

  let query = ctx.admin
    .from("leads")
    .select("name,phone,email,city,website,url,rating")
    .eq("user_id", ctx.userId)
    .order("captured_at", { ascending: false })
    .limit(5000);
  if (leadIds.length > 0) query = query.in("id", leadIds);
  if (searchId) query = query.eq("search_id", searchId);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const leads = (data ?? []) as Lead[];
  if (leads.length === 0) {
    return NextResponse.json({ error: "Nenhum lead para enviar." }, { status: 400 });
  }

  // Payload: só entram leads com nome e telefone; campos vazios são removidos.
  let niche: string | null = null;
  if (searchId) {
    const { data: search } = await ctx.admin
      .from("searches")
      .select("niche")
      .eq("id", searchId)
      .single();
    niche = search?.niche ?? null;
  }
  const payloadLeads = leads
    .filter((lead) => lead.name && lead.phone)
    .map((lead) => {
      const item: Record<string, unknown> = {
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        city: lead.city,
        niche,
        source: "leadmaps-saas",
      };
      Object.keys(item).forEach((key) => {
        if (item[key] === null || item[key] === undefined || item[key] === "") {
          delete item[key];
        }
      });
      return item;
    });

  try {
    const res = await fetch(settings.webhook_url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(settings.webhook_token
          ? { Authorization: `Bearer ${settings.webhook_token}` }
          : {}),
      },
      body: JSON.stringify({ leads: payloadLeads }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Webhook respondeu HTTP ${res.status}: ${detail}` },
        { status: 502 }
      );
    }
    return NextResponse.json({ sent: payloadLeads.length, status: res.status });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Falha ao chamar o webhook: ${err.message}`
            : "Falha ao chamar o webhook.",
      },
      { status: 502 }
    );
  }
}
