import { getServerUser, createAdminClient } from "./supabase-server";
import { isSupabaseConfigured } from "./supabase";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { LeadInput, WorkspaceSettings } from "./types";

export interface ApiContext {
  /** Usuário autenticado (null em modo demonstração sem Supabase). */
  user: User | null;
  /** Cliente admin (service role) ou null quando o Supabase não está configurado. */
  admin: SupabaseClient | null;
  /** user_id a usar nas escritas ("demo" em modo demonstração). */
  userId: string;
  configured: boolean;
}

/**
 * Contexto padrão das rotas de API:
 * - Supabase configurado + sem login → 401 (o handler decide).
 * - Supabase NÃO configurado → modo demonstração (user null, admin null).
 */
export async function getApiContext(): Promise<ApiContext> {
  const configured = isSupabaseConfigured();
  const user = await getServerUser();
  return {
    user,
    admin: createAdminClient(),
    userId: user?.id ?? "demo",
    configured,
  };
}

/** Resposta 401 padrão para rotas que exigem login. */
export function unauthorized() {
  return { error: "Não autenticado. Faça login para continuar." };
}

function preferNew<T>(oldValue: T | null | undefined, newValue: T | null | undefined): T | null {
  if (newValue !== null && newValue !== undefined && newValue !== "") return newValue;
  if (oldValue !== null && oldValue !== undefined && oldValue !== "") return oldValue;
  return null;
}

/**
 * Insere/atualiza leads com dedup por place_id.
 * Na mesclagem, o valor novo vence quando preenchido; o antigo é preservado
 * quando o novo está vazio (mesma regra da extensão analisada).
 */
export async function upsertLeads(
  admin: SupabaseClient,
  userId: string,
  searchId: string | null,
  leads: LeadInput[]
): Promise<number> {
  if (leads.length === 0) return 0;
  const placeIds = leads.map((lead) => lead.place_id);

  const { data: existing } = await admin
    .from("leads")
    .select(
      "place_id,name,phone,website,url,rating,user_ratings_total,email,instagram,linkedin,city"
    )
    .eq("user_id", userId)
    .in("place_id", placeIds);

  const byId = new Map<string, Record<string, unknown>>(
    (existing ?? []).map((row) => [row.place_id as string, row])
  );

  const rows = leads.map((lead) => {
    const old = byId.get(lead.place_id);
    return {
      user_id: userId,
      search_id: searchId,
      place_id: lead.place_id,
      name: lead.name,
      phone: preferNew(old?.phone as string | null, lead.phone),
      city: preferNew(old?.city as string | null, lead.city),
      website: preferNew(old?.website as string | null, lead.website),
      url: preferNew(old?.url as string | null, lead.url),
      rating: lead.rating ?? (old?.rating as number | null) ?? null,
      user_ratings_total:
        lead.user_ratings_total ?? (old?.user_ratings_total as number | null) ?? null,
      email: preferNew(old?.email as string | null, lead.email),
      instagram: preferNew(old?.instagram as string | null, lead.instagram),
      linkedin: preferNew(old?.linkedin as string | null, lead.linkedin),
      updated_at: new Date().toISOString(),
    };
  });

  const { data, error } = await admin
    .from("leads")
    .upsert(rows, { onConflict: "place_id" })
    .select("id");
  if (error) throw error;
  return data?.length ?? 0;
}

/** Carrega as configurações do workspace do usuário (webhook + Evolution). */
export async function loadWorkspaceSettings(
  admin: SupabaseClient,
  userId: string
): Promise<WorkspaceSettings | null> {
  const { data } = await admin
    .from("workspace_settings")
    .select("*")
    .eq("user_id", userId)
    .single();
  return (data as WorkspaceSettings | null) ?? null;
}
