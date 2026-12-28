import { NextRequest, NextResponse } from "next/server";
import {
  getApiContext,
  loadWorkspaceSettings,
  unauthorized,
} from "@/lib/api-helpers";
import { sendWhatsAppText } from "@/lib/evolution";
import { renderTemplate } from "@/lib/templates";
import { sanitizeBrazilianPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

/**
 * POST /api/whatsapp/send — { leadId?, phone?, name?, city?, message?, templateId? }
 * Envio individual via Evolution API do usuário.
 * A mensagem pode vir direta ou de um template (com {nome} e {cidade}).
 * Todo envio é registrado em message_logs.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const leadId = typeof body.leadId === "string" ? body.leadId : undefined;
  const templateId = typeof body.templateId === "string" ? body.templateId : undefined;

  const ctx = await getApiContext();
  if (ctx.configured && !ctx.user) {
    return NextResponse.json(unauthorized(), { status: 401 });
  }
  if (!ctx.admin || !ctx.user) {
    return NextResponse.json(
      { error: "Configure o Supabase para enviar WhatsApp." },
      { status: 503 }
    );
  }

  const settings = await loadWorkspaceSettings(ctx.admin, ctx.userId);
  if (!settings?.evolution_url || !settings?.evolution_key || !settings?.evolution_instance) {
    return NextResponse.json(
      { error: "Evolution API não configurada. Preencha em /configuracoes." },
      { status: 400 }
    );
  }

  let phone = typeof body.phone === "string" ? body.phone : "";
  let name = typeof body.name === "string" ? body.name : "";
  let city = typeof body.city === "string" ? body.city : "";
  let message = typeof body.message === "string" ? body.message : "";

  if (leadId) {
    const { data: lead } = await ctx.admin
      .from("leads")
      .select("name,phone,city")
      .eq("id", leadId)
      .eq("user_id", ctx.userId)
      .single();
    if (!lead) {
      return NextResponse.json({ error: "Lead não encontrado." }, { status: 404 });
    }
    phone = lead.phone ?? "";
    name = lead.name ?? "";
    city = lead.city ?? "";
  }

  if (templateId) {
    const { data: template } = await ctx.admin
      .from("templates")
      .select("content")
      .eq("id", templateId)
      .eq("user_id", ctx.userId)
      .single();
    if (!template) {
      return NextResponse.json({ error: "Template não encontrado." }, { status: 404 });
    }
    message = renderTemplate(template.content as string, { name, city });
  }

  if (!message.trim()) {
    return NextResponse.json({ error: "Informe a mensagem ou um template." }, { status: 400 });
  }

  const sanitized = sanitizeBrazilianPhone(phone);
  if (!sanitized) {
    return NextResponse.json(
      { error: "Número não passou na sanitização BR." },
      { status: 400 }
    );
  }

  const result = await sendWhatsAppText(settings, phone, message);

  await ctx.admin.from("message_logs").insert({
    user_id: ctx.userId,
    lead_id: leadId ?? null,
    phone: sanitized,
    message,
    status: result.ok ? "sucesso" : "erro",
    error: result.ok ? null : result.error ?? `HTTP ${result.status}`,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Falha no envio.", status: result.status },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true, status: result.status });
}
