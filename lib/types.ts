export type LeadStatus =
  | "novo"
  | "contato feito"
  | "proposta"
  | "negociação"
  | "fechado"
  | "perdido";

export const LEAD_STATUSES: LeadStatus[] = [
  "novo",
  "contato feito",
  "proposta",
  "negociação",
  "fechado",
  "perdido",
];

export interface Lead {
  id: string;
  user_id: string;
  search_id: string | null;
  place_id: string;
  name: string;
  phone: string | null;
  city: string | null;
  website: string | null;
  url: string | null;
  rating: number | null;
  user_ratings_total: number | null;
  email: string | null;
  instagram: string | null;
  linkedin: string | null;
  whatsapp_validated: boolean;
  status: LeadStatus;
  notes: string;
  captured_at: string;
  updated_at: string;
}

/** Campos usados na criação/atualização de um lead (sem id/timestamps). */
export interface LeadInput {
  place_id: string;
  name: string;
  phone?: string | null;
  city?: string | null;
  website?: string | null;
  url?: string | null;
  rating?: number | null;
  user_ratings_total?: number | null;
  email?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
}

export interface Search {
  id: string;
  user_id: string;
  niche: string;
  city: string;
  filters: Record<string, unknown>;
  total: number;
  created_at: string;
}

export type TemplateCategory =
  | "Vendas"
  | "Boas-vindas"
  | "Suporte"
  | "Cobrança"
  | "Outros";

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Vendas",
  "Boas-vindas",
  "Suporte",
  "Cobrança",
  "Outros",
];

export interface Template {
  id: string;
  user_id: string;
  name: string;
  category: TemplateCategory;
  content: string;
  tags: string[];
  created_at: string;
}

export interface MessageLog {
  id: string;
  user_id: string;
  lead_id: string | null;
  phone: string;
  message: string;
  status: "sucesso" | "erro";
  error: string | null;
  created_at: string;
}

export type DispatchJobStatus =
  | "pendente"
  | "em andamento"
  | "pausado"
  | "concluído"
  | "cancelado";

export interface DispatchJobProgress {
  sent: number;
  failed: number;
  total: number;
  current_index: number;
  last_batch_at?: string | null;
  sent_today?: number;
}

export interface DispatchJob {
  id: string;
  user_id: string;
  template_id: string | null;
  status: DispatchJobStatus;
  delay_min_s: number;
  delay_max_s: number;
  batch_size: number;
  batch_pause_min: number;
  daily_limit: number;
  lead_ids: string[];
  message_text: string | null;
  progress: DispatchJobProgress;
  created_at: string;
}

export interface WorkspaceSettings {
  user_id: string;
  webhook_url: string | null;
  webhook_token: string | null;
  evolution_url: string | null;
  evolution_key: string | null;
  evolution_instance: string | null;
  evolution_auto_send: boolean;
}
