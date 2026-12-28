import { NextRequest, NextResponse } from "next/server";
import { getApiContext, unauthorized } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/**
 * POST /api/dispatch/start — { leadIds, templateId?, message?, delayMin?, delayMax?, batchSize?, batchPauseMin?, dailyLimit? }
 * Cria um job de disparo em massa (status "pendente").
 * Padrões anti-ban: delay aleatório 20–30 s, lote de 400, pausa de 3 min,
 * limite diário de 1.000 envios.
 * O processamento é feito por /api/dispatch/process (um envio por chamada).
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const leadIds = Array.isArray(body.leadIds) ? (body.leadIds as string[]) : [];
  const templateId = typeof body.templateId === "string" ? body.templateId : null;
  const message = typeof body.message === "string" ? body.message : null;

  if (leadIds.length === 0) {
    return NextResponse.json({ error: "Selecione ao menos um lead." }, { status: 400 });
  }

  const ctx = await getApiContext();
  if (ctx.configured && !ctx.user) {
    return NextResponse.json(unauthorized(), { status: 401 });
  }
  if (!ctx.admin || !ctx.user) {
    return NextResponse.json(
      { error: "Configure o Supabase para criar disparos." },
      { status: 503 }
    );
  }

  const delayMin = Math.max(1, Number(body.delayMin) || 20);
  const delayMax = Math.max(delayMin, Number(body.delayMax) || 30);

  const { data: job, error } = await ctx.admin
    .from("dispatch_jobs")
    .insert({
      user_id: ctx.userId,
      template_id: templateId,
      status: "pendente",
      delay_min_s: delayMin,
      delay_max_s: delayMax,
      batch_size: Math.max(1, Number(body.batchSize) || 400),
      batch_pause_min: Math.max(0, Number(body.batchPauseMin) || 3),
      daily_limit: Math.max(1, Number(body.dailyLimit) || 1000),
      lead_ids: leadIds,
      message_text: message,
      progress: { sent: 0, failed: 0, total: leadIds.length, current_index: 0 },
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ job });
}
