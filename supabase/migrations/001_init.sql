-- LeadMaps SaaS — migration inicial (001_init.sql)
-- Banco: PostgreSQL (Supabase). Rode no SQL Editor do Supabase.
-- Todas as tabelas têm RLS habilitado: cada usuário só vê os próprios dados.
-- Observação: `leads.place_id` é UNIQUE global (MVP single-tenant por busca).
-- Para multi-tenant total, troque por UNIQUE (user_id, place_id).

-- ============ Função utilitária: updated_at automático ============
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ searches: cada busca por nicho + cidade ============
create table if not exists public.searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  niche text not null,
  city text not null,
  filters jsonb not null default '{}'::jsonb,
  total integer not null default 0,
  created_at timestamptz not null default now()
);

-- ============ leads: um lead por empresa (dedup por place_id) ============
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  search_id uuid references public.searches(id) on delete set null,
  place_id text not null unique,
  name text not null,
  phone text,
  city text,
  website text,
  url text,
  rating numeric(2, 1),
  user_ratings_total integer,
  email text,
  instagram text,
  linkedin text,
  whatsapp_validated boolean not null default false,
  status text not null default 'novo',
  notes text not null default '',
  captured_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_user_id_idx on public.leads (user_id);
create index if not exists leads_search_id_idx on public.leads (search_id);
create index if not exists leads_status_idx on public.leads (status);

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ============ templates: mensagens de WhatsApp com {nome} e {cidade} ============
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  category text not null default 'Outros',
  content text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists templates_user_id_idx on public.templates (user_id);

-- ============ message_logs: histórico de envios (status/erro) ============
create table if not exists public.message_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  lead_id uuid references public.leads(id) on delete set null,
  phone text not null,
  message text not null,
  status text not null default 'sucesso',
  error text,
  created_at timestamptz not null default now()
);
create index if not exists message_logs_user_id_idx on public.message_logs (user_id);
create index if not exists message_logs_created_at_idx on public.message_logs (created_at desc);

-- ============ dispatch_jobs: fila de disparo em massa com anti-ban ============
create table if not exists public.dispatch_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  template_id uuid references public.templates(id) on delete set null,
  status text not null default 'pendente',
  delay_min_s integer not null default 20,
  delay_max_s integer not null default 30,
  batch_size integer not null default 400,
  batch_pause_min integer not null default 3,
  daily_limit integer not null default 1000,
  lead_ids uuid[] not null default '{}',
  message_text text,
  progress jsonb not null default '{"sent": 0, "failed": 0, "total": 0, "current_index": 0}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists dispatch_jobs_user_id_idx on public.dispatch_jobs (user_id);

-- ============ workspace_settings: webhook + Evolution API do usuário ============
create table if not exists public.workspace_settings (
  user_id uuid primary key,
  webhook_url text,
  webhook_token text,
  evolution_url text,
  evolution_key text,
  evolution_instance text,
  evolution_auto_send boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists workspace_settings_set_updated_at on public.workspace_settings;
create trigger workspace_settings_set_updated_at
  before update on public.workspace_settings
  for each row execute function public.set_updated_at();

-- ============ default_templates: os 4 modelos iniciais (sem dono) ============
-- O app copia estes modelos para a tabela `templates` do usuário na primeira
-- visita à página de Templates (ou via função abaixo).
create table if not exists public.default_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  content text not null,
  tags text[] not null default '{}'
);

insert into public.default_templates (name, category, content, tags) values
  (
    'Primeiro Contato (Google Maps)',
    'Vendas',
    'Olá, {nome}! Tudo bem? Encontrei a empresa de vocês no Google Maps, aqui em {cidade}, e gostaria de apresentar um serviço que ajuda empresas da região a receber mais clientes pelo WhatsApp. Posso te mandar uma explicação rápida?',
    array['primeiro contato', 'google maps']
  ),
  (
    'Apresentação Comercial',
    'Vendas',
    'Olá, {nome}! Trabalho com prospecção para empresas de {cidade}. Vi o perfil de vocês no Google e acredito que consigo ajudar a trazer mais orçamentos por mês. Quer que eu mostre como funciona, sem compromisso?',
    array['apresentação', 'comercial']
  ),
  (
    'Follow-up de Proposta',
    'Vendas',
    'Olá, {nome}! Passando para saber se você conseguiu ver a proposta que enviei para a empresa em {cidade}. Fico à disposição para tirar qualquer dúvida e ajustar as condições, se precisar.',
    array['follow-up', 'proposta']
  ),
  (
    'Cobrança Amigável',
    'Cobrança',
    'Olá, {nome}! Tudo bem? Passando para lembrar da fatura que venceu recentemente da empresa em {cidade}. Se já foi paga, pode desconsiderar esta mensagem. Caso precise de segunda via ou de um novo prazo, me avisa por aqui.',
    array['cobrança', 'fatura']
  )
on conflict do nothing;

-- ============ RLS: cada usuário só acessa os próprios dados ============
alter table public.searches enable row level security;
alter table public.leads enable row level security;
alter table public.templates enable row level security;
alter table public.message_logs enable row level security;
alter table public.dispatch_jobs enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.default_templates enable row level security;

drop policy if exists "own_searches" on public.searches;
create policy "own_searches" on public.searches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_leads" on public.leads;
create policy "own_leads" on public.leads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_templates" on public.templates;
create policy "own_templates" on public.templates
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_message_logs" on public.message_logs;
create policy "own_message_logs" on public.message_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_dispatch_jobs" on public.dispatch_jobs;
create policy "own_dispatch_jobs" on public.dispatch_jobs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_workspace_settings" on public.workspace_settings;
create policy "own_workspace_settings" on public.workspace_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Templates padrão: qualquer usuário autenticado pode ler (para copiar).
drop policy if exists "read_default_templates" on public.default_templates;
create policy "read_default_templates" on public.default_templates
  for select using (auth.role() = 'authenticated');
