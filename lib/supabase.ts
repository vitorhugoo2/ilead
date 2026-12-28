import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Configuração do Supabase lida das variáveis de ambiente.
 * Valores "placeholder" permitem que o projeto compile e rode em modo
 * demonstração sem um projeto real configurado.
 */
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return (
    url.length > 0 &&
    key.length > 0 &&
    !url.includes("placeholder") &&
    !url.includes("SEU-PROJETO") &&
    !key.includes("placeholder") &&
    !key.includes("SUA-CHAVE")
  );
}

let browserClient: SupabaseClient | null = null;

/** Cliente Supabase para uso no navegador (componentes client). */
export function createClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return browserClient;
}
