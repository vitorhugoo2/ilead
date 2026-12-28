import { NextRequest, NextResponse } from "next/server";
import { getApiContext, loadWorkspaceSettings, unauthorized } from "@/lib/api-helpers";
import { randomDelaySeconds, sendWhatsAppText } from "@/lib/evolution";
import { renderTemplate } from "@/lib/templates";
import { sanitizeBrazilianPhone } from "@/lib/phone";
import type { DispatchJob, DispatchJobProgress } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/dispatch/process — { jobId }
 * Processa UM envio da fila do job e devolve o delay recomendado
 * (nextDelaySeconds) até a próxima chamada.
 *
 * Desenho do worker (scaffold): um envio por chamada, sem sleep dentro da
 * função — ideal para serverless. Quem chama (cron, worker ou botão manual)
 * deve respeitar `nextDelaySeconds` entre as chamadas:
 * - delay aleatório entre envios (padrão 20–30 s);
 * - pausa de lote (padrão 3 min a cada 400 envios);
 * - limite diário (padrão 1.000) — ao atingir, o job pausa sozinho.
 *
 * Para produção, use um worker com fila persistente (ex.: pg_cron, Inngest
 * ou um script Node em loop). Ver o README.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const jobId = typeof body.jobId === "string" ? body.jobId : "";

  if (!jobId) {
    return NextResponse.json({ error: "Informe o jobId." }, { status: 400 });
  }

  const ctx = await getApiContext();
  if (ctx.configured && !ctx.user) {
    return NextResponse.json(unauthorized(), { status: 401 });
  }
  if (!ctx.admin || !ctx.user) {
    return NextResponse.json(
      { error: "Configure o Supabase para processar disparos." },
      { status: 503 }
    );
  }

  const { data: jobRow, error: jobError } = await ctx.admin
    .from("dispatch_jobs")
    .select("*")
    .eq("id", jobId)
    .eq("user_id", ctx.userId)
    .single();
  if (jobError || !jobRow) {
    return NextResponse.json({ error: "Job não encontrado." }, { status: 404 });
  }
  const job = jobRow as DispatchJob;
  const progress = job.progress as DispatchJobProgress;

  if (job.status === "concluído" || job.status === "cancelado") {
    return NextResponse.json({ done: true, job });
  }
  if (job.status === "pausado") {
    return NextResponse.json({ done: false, paused: true, job });
  }

  const sentToday = progress.sent_today ?? progress.sent;
  if (sentToday >= job.daily_limit) {
    await ctx.admin
      .from("dispatch_jobs")
      .update({ status: "pausado" })
      .eq("id", job.id);
    return NextResponse.json({
      done: false,
      blocked: "daily_limit",
      message: `Limite diário de ${job.daily_limit} envios atingido.`,
      job: { ...job, status: "pausado" },
    });
  }

  const index = progress.current_index;
  if (index >= job.lead_ids.length) {
    await ctx.admin
      .from("dispatch_jobs")
      .update({ status: "concluído" })
      .eq("id", job.id);
    return NextResponse.json({ done: true, job: { ...job, status: "concluído" } });
  }

  const leadId = job.lead_ids[index];
  const { data: lead } = await ctx.admin
    .from("leads")
    .select("id,name,phone,city")
    .eq("id", leadId)
    .single();

  const settings = await loadWorkspaceSettings(ctx.admin, ctx.userId);

  let message = job.message_text ?? "";
  if (!message && job.template_id) {
    const { data: template } = await ctx.admin
      .from("templates")
      .select("content")
      .eq("id", job.template_id)
      .single();
    if (template) {
      message = renderTemplate(template.content as string, {
        name: lead?.name ?? "",
        city: lead?.city ?? "",
      });
    }
  }
  if (message.includes("{nome}") && lead) {
    message = renderTemplate(message, { name: lead.name, city: lead.city });
  }

  let ok = false;
  let error: string | null = null;

  if (!lead) {
    error = "Lead não encontrado.";
  } else if (!message.trim()) {
    error = "Job sem mensagem (template ou texto).";
  } else if (!settings?.evolution_url || !settings?.evolution_key || !settings?.evolution_instance) {
    error = "Evolution API não configurada.";
  } else {
    const sanitized = sanitizeBrazilianPhone(lead.phone);
    if (!sanitized) {
      error = "Número não passou na sanitização BR.";
    } else {
      const result = await sendWhatsAppText(settings, lead.phone ?? "", message);
      ok = result.ok;
      error = result.ok ? null : result.error ?? `HTTP ${result.status}`;
    }
    await ctx.admin.from("message_logs").insert({
      user_id: ctx.userId,
      lead_id: lead.id,
      phone: sanitized ?? lead.phone ?? "",
      message,
      status: ok ? "sucesso" : "erro",
      error,
    });
  }

  const newProgress: DispatchJobProgress = {
    ...progress,
    sent: progress.sent + (ok ? 1 : 0),
    failed: progress.failed + (ok ? 0 : 1),
    current_index: index + 1,
    sent_today: sentToday + (ok ? 1 : 0),
  };
  const done = newProgress.current_index >= job.lead_ids.length;

  // Pausa de lote: ao fechar um lote, o próximo delay vira a pausa configurada.
  const hitBatchBoundary =
    !done &&
    job.batch_size > 0 &&
    newProgress.current_index % job.batch_size === 0;
  const nextDelaySeconds = hitBatchBoundary
    ? job.batch_pause_min * 60
    : randomDelaySeconds(job.delay_min_s, job.delay_max_s);

  await ctx.admin
    .from("dispatch_jobs")
    .update({
      status: done ? "concluído" : "em andamento",
      progress: {
        ...newProgress,
        last_batch_at: hitBatchBoundary ? new Date().toISOString() : progress.last_batch_at,
      },
    })
    .eq("id", job.id);

  return NextResponse.json({
    done,
    sent: ok,
    error,
    nextDelaySeconds,
    batchPause: hitBatchBoundary,
    job: {
      ...job,
      status: done ? "concluído" : "em andamento",
      progress: newProgress,
    },
  });
}
