import Link from "next/link";
import Logo from "@/components/Logo";

/**
 * Landing pública do iLead (raiz).
 * Quem chega pelo LinkedIn entende o produto em segundos e entra pelo CTA.
 * Sem métricas, depoimentos ou preços inventados: só o que o app faz hoje.
 */

const STEPS = [
  {
    n: "01",
    title: "Busque por nicho e cidade",
    text: "“Barbearia em Contagem”, “clínica em Belo Horizonte”. O iLead consulta a Places API oficial do Google e traz as empresas da região.",
  },
  {
    n: "02",
    title: "Veja quem é oportunidade",
    text: "Telefone, avaliação e presença digital de cada empresa na mesma tela — com destaque para quem ainda não tem site próprio.",
  },
  {
    n: "03",
    title: "Organize e aborde",
    text: "Leads salvos com status de funil, modelos de mensagem e abordagem pelo WhatsApp com limites e histórico, sem virar spam.",
  },
];

const AUDIENCE = [
  "Quem vende site e automação para comércio local",
  "Agências e freelancers que prospectam na própria cidade",
  "Negócios B2B que precisam de lista local qualificada",
];

const MOCK_LEADS = [
  { name: "Barbearia Navalha & Arte", meta: "Contagem, MG · ★ 4,9 (212)", tag: "sem site", hot: true },
  { name: "Clínica Odonto Sorriso", meta: "Belo Horizonte, MG · ★ 4,7 (98)", tag: "com site", hot: false },
  { name: "Pet Shop Amigo Fiel", meta: "Betim, MG · ★ 4,8 (341)", tag: "sem site", hot: true },
  { name: "Academia Corpo em Forma", meta: "Contagem, MG · ★ 4,6 (57)", tag: "novo", hot: false },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Fundo: grade de mapa + brilho de sinal */}
      <div className="map-grid pointer-events-none absolute inset-x-0 top-0 h-[640px]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[420px] w-[420px] rounded-full bg-accent/15 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Topo */}
        <header className="flex items-center justify-between py-5">
          <Logo href="/" />
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Acesso">
            <Link href="/login" className="btn-ghost font-semibold">
              Entrar
            </Link>
            <Link href="/login?mode=signup" className="btn-primary">
              Criar conta
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section className="grid items-center gap-12 pb-16 pt-8 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24">
          <div>
            <p className="eyebrow rise flex items-center gap-2">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-accent" />
              Prospecção local · Google Places
            </p>
            <h1 className="rise rise-1 mt-4 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-cream sm:text-6xl">
              Seus próximos clientes já estão{" "}
              <span className="text-accent">no mapa</span>.
            </h1>
            <p className="rise rise-2 mt-5 max-w-xl text-lg leading-relaxed text-muted">
              O iLead encontra empresas locais por nicho e cidade, mostra quem
              ainda não tem site, organiza os leads e prepara a abordagem pelo
              WhatsApp — sem planilha bagunçada e sem disparo em massa.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login?mode=signup" className="btn-primary px-6 py-3.5 text-base">
                Começar agora
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/login" className="btn-secondary px-6 py-3.5 text-base text-cream">
                Já tenho conta
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">
              Busca real pela Places API oficial · leads salvos na sua conta ·
              você aprova cada abordagem
            </p>
          </div>

          {/* Prévia do produto (destaque de vidro) */}
          <div className="rise rise-2 relative" aria-hidden="true">
            <div className="glass-panel rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                    Busca
                  </p>
                  <p className="mt-1 font-bold text-cream">
                    Barbearia · Contagem, MG
                  </p>
                </div>
                <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
                  28 empresas
                </span>
              </div>

              <ul className="mt-5 space-y-2.5">
                {MOCK_LEADS.map((lead) => (
                  <li
                    key={lead.name}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-cream">{lead.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">{lead.meta}</p>
                    </div>
                    <span
                      className={
                        lead.hot
                          ? "shrink-0 rounded-full bg-signal px-2.5 py-1 text-[0.68rem] font-extrabold uppercase tracking-wide text-[#2a1c00]"
                          : "shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-muted"
                      }
                    >
                      {lead.tag}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-accent px-4 py-3 text-[#04120b]">
                <p className="text-sm font-bold">2 empresas sem site</p>
                <p className="text-sm font-extrabold">Abordar →</p>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Prévia ilustrativa da tela de resultados
            </p>
          </div>
        </section>

        {/* Como funciona */}
        <section className="border-t border-border/70 py-14 lg:py-20" aria-labelledby="como-funciona">
          <p className="eyebrow">Como funciona</p>
          <h2 id="como-funciona" className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
            Do mapa para a conversa em três passos
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.n} className="card p-6 transition duration-200 ease-out hover:-translate-y-1 hover:border-accent/40">
                <p className="font-mono text-sm font-bold text-accent">{step.n}</p>
                <h3 className="mt-3 text-lg font-bold text-cream">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Para quem + responsabilidade */}
        <section className="grid gap-4 pb-14 lg:grid-cols-2 lg:pb-20">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Para quem é</p>
            <ul className="mt-5 space-y-3">
              {AUDIENCE.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-neutral-200">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-extrabold text-accent">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Prospecção com responsabilidade</p>
            <p className="mt-5 leading-relaxed text-muted">
              Dado público não é convite para spam. No iLead, a abordagem é
              preparada lead a lead, com modelo de mensagem, limites de envio
              e histórico do que já foi feito — para você construir relação com
              o comércio da sua região, não queimar o seu número.
            </p>
          </div>
        </section>

        {/* CTA final */}
        <section className="relative overflow-hidden rounded-[2rem] border border-accent/30 bg-gradient-to-br from-[#123528] via-panel to-panel px-6 py-12 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
            Encontre hoje as empresas que ainda não têm site na sua cidade.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted">
            Crie sua conta, faça a primeira busca e veja a lista de
            oportunidades aparecer.
          </p>
          <Link href="/login?mode=signup" className="btn-primary mt-8 px-7 py-3.5 text-base">
            Criar conta no iLead
            <span aria-hidden="true">→</span>
          </Link>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 py-10 text-sm text-muted">
          <Logo href="/" />
          <p>Prospecção local com dados da Places API oficial do Google.</p>
        </footer>
      </div>
    </div>
  );
}
