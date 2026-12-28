import { sanitizeBrazilianPhone } from "./phone";
import type { WorkspaceSettings } from "./types";

export interface EvolutionSendResult {
  ok: boolean;
  status: number;
  error?: string;
}

/**
 * Envia uma mensagem de texto via Evolution API (servidor do próprio usuário).
 * A Evolution NÃO é o WhatsApp oficial: é uma conexão não-oficial (protocolo
 * do WhatsApp Web). Disparo em massa sempre carrega risco de banimento do
 * número — os delays anti-ban reduzem, não eliminam esse risco.
 */
export async function sendWhatsAppText(
  settings: WorkspaceSettings,
  rawPhone: string,
  text: string
): Promise<EvolutionSendResult> {
  const number = sanitizeBrazilianPhone(rawPhone);
  if (!number) {
    return { ok: false, status: 400, error: "Número não passou na sanitização BR." };
  }
  if (!settings.evolution_url || !settings.evolution_key || !settings.evolution_instance) {
    return {
      ok: false,
      status: 400,
      error: "Evolution API não configurada. Preencha em /configuracoes.",
    };
  }

  const base = settings.evolution_url.replace(/\/+$/, "");
  const url = `${base}/message/sendText/${settings.evolution_instance}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: settings.evolution_key,
      },
      body: JSON.stringify({ number, text }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      let detail = body;
      try {
        const parsed = JSON.parse(body) as { message?: string; error?: string };
        detail = parsed.message || parsed.error || body;
      } catch {
        // mantém o corpo bruto
      }
      return { ok: false, status: res.status, error: detail || `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : "Falha de rede ao chamar a Evolution API.",
    };
  }
}

/** Delay aleatório entre min e max segundos (anti-ban). */
export function randomDelaySeconds(min: number, max: number): number {
  const lo = Math.max(1, Math.min(min, max));
  const hi = Math.max(lo, max);
  return Math.floor(lo + Math.random() * (hi - lo + 1));
}
