<div align="center">

# 📍 iLead

### Seus próximos clientes já estão no mapa.

**Plataforma de prospecção B2B local** que encontra empresas no Google Places,
destaca quem ainda **não tem site** e organiza a abordagem comercial —
sem scraping, sem disparo em massa irresponsável.

[![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Demo no ar](https://img.shields.io/badge/Demo_no_ar-ilead--eight.vercel.app-0B3D2E?style=for-the-badge&logo=vercel&logoColor=white)](https://ilead-eight.vercel.app)

![Landing page do iLead](docs/landing.png)

**[▶ Ver a demo no ar](https://ilead-eight.vercel.app)** ·
[Como rodar localmente](#-como-rodar-localmente) ·
[Funcionalidades](#-funcionalidades) ·
[Roadmap](#-roadmap)

</div>

---

## 💡 O problema

Muita empresa boa depende só de indicação porque não sabe onde estão os
próximos clientes. Ao mesmo tempo, quem vende site, automação ou serviço para
comércio local perde horas garimpando empresa por empresa no mapa — sem saber
quem já tem site, quem tem telefone público e quem vale a abordagem.

O **iLead** resolve os dois lados: busca negócios reais por segmento e cidade
na **API oficial do Google Places**, mostra telefone, avaliação e presença
digital de cada um, e acende um selo âmbar **"sem site"** justamente em quem
mais precisa de ajuda digital. A partir daí, organiza os leads e prepara a
abordagem comercial com responsabilidade.

> **Sem scraping.** A fonte de dados é a Places API oficial do Google.
> Raspar o Google Maps viola os termos de uso e quebra a cada mudança de layout.

---

## ✨ Funcionalidades

- 🔎 **Busca real no Google Places** — por nicho + cidade, com telefone,
  avaliação, número de reviews, endereço e link do Maps de cada empresa.
- 🟠 **Selo "sem site"** — destaque visual para empresas sem presença digital
  própria: a oportunidade mais quente para quem vende site e automação.
- 🗂️ **Organização de leads** — dashboard com cartões de resumo (leads,
  sem site, selecionados, fechados), filtro, seleção e status por lead.
- 📤 **Exportação CSV e webhook** — baixe os leads ou envie para o seu CRM
  e automações com um clique.
- 💬 **Templates de WhatsApp** — mensagens prontas com variáveis
  `{nome}` e `{cidade}`, com prévia em estilo conversa.
- 🕘 **Histórico de envios** — log do que foi enviado, para quem e quando.
- ⏳ **Fila de disparo com ritmo humano** — delay aleatório entre envios,
  pausa entre lotes e limite diário configurável, em vez de rajada.
- 🔐 **Login e dados isolados** — autenticação por e-mail/senha e Row Level
  Security no Postgres: cada usuário só enxerga os próprios leads.
- 🧪 **Modo demonstração** — sem chave do Google, o app roda com leads de
  exemplo para você testar o fluxo inteiro sem gastar nada.

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Front-end e back-end | **Next.js 15** (App Router) + **React 19** + **TypeScript** |
| Estilo | **Tailwind CSS 3** — identidade visual própria "mapa à noite" |
| Banco e autenticação | **Supabase** (Postgres + Auth + RLS) |
| Dados de empresas | **Google Places API (New)** — Text Search + Place Details |
| WhatsApp | **Evolution API** do próprio usuário (conexão não-oficial, ver avisos) |
| Hospedagem | **Vercel** (demo) — roda em qualquer host Node ≥ 22 |

---

## 🏗️ Arquitetura resumida

```
app/
  page.tsx                 Landing pública de apresentação
  dashboard/page.tsx       Leads, filtro, seleção, CSV, webhook, disparo
  buscar/page.tsx          Busca por nicho + cidade
  templates/page.tsx       Templates com prévia estilo WhatsApp
  historico/page.tsx       Fila de disparo + log de envios
  configuracoes/page.tsx   Webhook + Evolution API
  login/page.tsx           Login por e-mail/senha (Supabase Auth)
  api/
    search/route.ts        POST — busca (Places API ou modo demo)
    export/route.ts        GET  — exporta CSV
    webhook/send/route.ts  POST — envia {"leads": [...]} ao webhook
    whatsapp/send/route.ts POST — envio individual via Evolution
    dispatch/start/route.ts    POST — cria job de disparo
    dispatch/process/route.ts  POST — processa UM envio da fila
components/                LeadTable, SearchForm, TemplateEditor,
                           WhatsAppPreview, DispatchModal, Navbar, AppShell
lib/
  places.ts                Text Search + Place Details (Places API New)
  supabase.ts              Cliente browser
  supabase-server.ts       Cliente server (cookies) + admin (service role)
  csv.ts · phone.ts        CSV e sanitização de telefone BR
  templates.ts             Templates iniciais + variáveis {nome}/{cidade}
  evolution.ts             Envio via Evolution API + delay aleatório
  mock.ts                  Leads de exemplo do modo demonstração
supabase/migrations/       Tabelas + RLS + seed de templates
middleware.ts              Protege as páginas internas (→ /login)
```

O disparo é uma **fila persistente** (`dispatch_jobs`): cada chamada a
`/api/dispatch/process` envia **uma** mensagem e devolve quanto tempo esperar
antes da próxima. Um cron ou worker simples chama o endpoint em loop
respeitando o delay — nada de envio em paralelo.

---

## 🚀 Como rodar localmente

Pré-requisitos: **Node.js ≥ 22** e uma conta gratuita no
[Supabase](https://supabase.com/dashboard).

### 1. Clone e instale

```bash
git clone https://github.com/vitorhugoo2/ilead.git
cd ilead
npm install
```

### 2. Supabase (gratuito)

1. Crie um projeto no [Supabase](https://supabase.com/dashboard) e anote a
   **URL** e a **anon key** em *Settings → API*.
2. No **SQL Editor**, cole e rode `supabase/migrations/001_init.sql` —
   cria as tabelas, o RLS e os templates padrão.
3. Em *Authentication → Providers → Email*, deixe o login por e-mail ativo.
   Para testar sem confirmar e-mail, desative "Confirm email"
   (só em desenvolvimento).

### 3. Google Places API (chave própria)

1. No [Google Cloud Console](https://console.cloud.google.com), crie um
   projeto e ative a **Places API (New)**.
2. Crie uma chave em *APIs e serviços → Credenciais* e restrinja à
   Places API (boa prática).
3. A cota gratuita mensal do Text Search Enterprise cobre o uso de teste
   com folga — confirme os valores atuais no console. **Sem a chave, o app
   roda em modo demonstração**, com leads de exemplo.

> ⚠️ **Sobre a Maps Demo Key:** o Google oferece uma chave de demonstração
> sem cartão, mas os termos dela são **somente para avaliação, teste e
> prototipagem** — uso comercial/operacional não é permitido. Para usar o
> iLead de verdade, crie sua própria chave com faturamento configurado,
> restrinja a chave à Places API e coloque uma cota diária como proteção.

### 4. Variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha o `.env.local` com os **seus** valores (o `.env.example` traz só os
nomes, sem nenhum valor real):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_PLACES_API_KEY=
```

> 🔒 A `SUPABASE_SERVICE_ROLE_KEY` contorna o RLS e só é usada no servidor.
> Nunca a exponha no navegador nem a commite — o `.gitignore` já cobre
> `.env*`, confira antes de qualquer push.

### 5. Rode

```bash
npm run dev        # http://localhost:3000
npm run build      # valida a versão de produção
npm start
```

Sem Supabase configurado, o app abre em **modo demonstração**. Com Supabase,
crie sua conta na tela de login e use de verdade.

### Deploy

Na **Vercel**: importe o repositório, cadastre as mesmas variáveis em
*Settings → Environment Variables* e faça o deploy. Lembre de registrar o
domínio do app em *Authentication → URL Configuration → Site URL* no Supabase.

---

## 📌 Status do projeto

**Em evolução ativa.** A landing, o login, a busca real no Google Places
(em ambiente de teste), a organização de leads, os templates e o histórico
já funcionam. O próximo passo é a operação comercial completa: chave
definitiva do Places, número de WhatsApp dedicado e aquecido, e as
proteções da fila abaixo.

## 🗺️ Roadmap

- [ ] **Opt-out de verdade** — registrar quem pediu para sair e bloquear
      qualquer envio futuro para esse número, antes de qualquer disparo.
- [ ] **Validação de WhatsApp** — checar se o número tem WhatsApp antes de
      enviar (economiza banimento e abordagem perdida).
- [ ] **Aprovação lead a lead** — fila de revisão para nenhuma mensagem sair
      sem um humano aprovar.
- [ ] **Enriquecimento pelo site da empresa** — extrair e-mail, Instagram e
      LinkedIn do site do lead.
- [ ] **CRM mínimo** — tela de detalhe do lead com status, notas e histórico
      de contato.
- [ ] **Worker de disparo em produção** — cron processando a fila com os
      limites conservadores.

---

## ⚠️ Avisos importantes

- **Evolution API não é o WhatsApp oficial.** A conexão é não-oficial
  (protocolo do WhatsApp Web) e sempre carrega risco de banimento do número.
  Delay, pausa e limite diário reduzem o risco, mas não eliminam — e nunca
  use seu número principal. Para operação séria, avalie a API oficial da Meta.
- **LGPD.** Telefone — principalmente o WhatsApp pessoal de MEI/autônomo —
  é dado pessoal, mesmo quando público no Maps. Colete dados de pessoa
  jurídica quando possível, registre a origem e ofereça exclusão fácil.
- **Prospecção responsável.** O iLead foi feito para abordagem um a um, com
  mensagem personalizada e respeito a quem não quer contato — não para spam.

---

<div align="center">

Feito no Brasil 🇧🇷 por **[Vitor Hugo Alves](https://www.linkedin.com/in/vitor-hugodev)**
— desenvolvedor front-end e mobile, estudante de ADS na Newton Paiva.

**[▶ Demo no ar](https://ilead-eight.vercel.app)** ·
**[LinkedIn](https://www.linkedin.com/in/vitor-hugodev)**

</div>
