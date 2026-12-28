"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";
import { getDemoLeads } from "@/lib/mock";
import type { Lead, LeadStatus, Template } from "@/lib/types";
import type { LeadInput } from "@/lib/types";
import LeadTable from "@/components/LeadTable";
import DispatchModal from "@/components/DispatchModal";

function demoLead(input: LeadInput, index: number): Lead {
  const now = new Date().toISOString();
  return {
    id: `demo-${index}`,
    user_id: "demo",
    search_id: null,
    place_id: input.place_id,
    name: input.name,
    phone: input.phone ?? null,
    city: input.city ?? null,
    website: input.website ?? null,
    url: input.url ?? null,
    rating: input.rating ?? null,
    user_ratings_total: input.user_ratings_total ?? null,
    email: null,
    instagram: null,
    linkedin: null,
    whatsapp_validated: false,
    status: "novo",
    notes: "",
    captured_at: now,
    updated_at: now,
  };
}

export default function DashboardPage() {
  const configured = isSupabaseConfigured();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState("");
  const [showDispatch, setShowDispatch] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setNotice("");
    if (!configured) {
      // Modo demonstração: dados fictícios, sem banco.
      setLeads(getDemoLeads().map(demoLead));
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("captured_at", { ascending: false })
      .limit(200);
    if (error) {
      setNotice(`Não consegui carregar os leads: ${error.message}`);
    } else {
      setLeads((data ?? []) as Lead[]);
    }
    const { data: tplData } = await supabase
      .from("templates")
      .select("*")
      .order("created_at", { ascending: true });
    setTemplates((tplData ?? []) as Template[]);
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((lead) =>
      [lead.name, lead.phone, lead.city, lead.website, lead.url]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [leads, filter]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (filtered.every((lead) => selected.has(lead.id))) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((lead) => lead.id)));
    }
  }

  async function changeStatus(id: string, status: LeadStatus) {
    setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
    if (!configured) return;
    const { error } = await createClient()
      .from("leads")
      .update({ status })
      .eq("id", id);
    if (error) setNotice(`Não consegui salvar o status: ${error.message}`);
  }

  async function sendWebhook() {
    setNotice("");
    try {
      const res = await fetch("/api/webhook/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: selected.size > 0 ? [...selected] : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha no webhook.");
      setNotice(`Webhook enviado: ${data.sent} lead(s).`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha no webhook.");
    }
  }

  const semSite = leads.filter((lead) => !lead.website).length;
  const fechados = leads.filter((lead) => lead.status === "fechado").length;
  const stats = [
    { label: "Leads na base", value: leads.length },
    { label: "Sem site (oportunidade)", value: semSite, hot: true },
    { label: "Selecionados", value: selected.size },
    { label: "Fechados", value: fechados },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Seus leads</p>
          <h1 className="page-title mt-1">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {leads.length} lead(s) · {selected.size} selecionado(s)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/export?format=csv" className="btn-secondary">
            Exportar CSV
          </a>
          <button onClick={sendWebhook} className="btn-secondary">
            Enviar webhook
          </button>
          <button
            onClick={() => {
              if (selected.size === 0) {
                setNotice("Selecione ao menos um lead para disparar.");
                return;
              }
              setShowDispatch(true);
            }}
            className="btn-primary"
          >
            Disparar WhatsApp ({selected.size})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4">
            <p className={`text-3xl font-extrabold tracking-tight ${stat.hot ? "text-signal" : "text-cream"}`}>
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {!configured && (
        <div className="rounded-2xl border border-yellow-800/80 bg-yellow-950/70 p-4 text-sm text-yellow-100">
          <strong>Modo demonstração.</strong> O Supabase não está configurado, então
          a tabela abaixo mostra leads fictícios. Crie o projeto no Supabase, rode a
          migration e preencha o <code>.env.local</code> — o passo a passo está no README.
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-accent/30 bg-accent/10 p-3.5 text-sm text-neutral-100">{notice}</div>
      )}

      <div className="flex flex-wrap gap-2">
        <input
          className="input max-w-sm"
          placeholder="Filtrar por nome, telefone, cidade, site…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button onClick={loadLeads} className="btn-ghost" disabled={loading}>
          Atualizar
        </button>
      </div>

      {loading ? (
        <div className="card space-y-3 p-5" aria-label="Carregando leads">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-xl bg-panel2" />
          ))}
        </div>
      ) : (
        <LeadTable
          leads={filtered}
          selected={selected}
          onToggle={toggle}
          onToggleAll={toggleAll}
          onStatusChange={changeStatus}
        />
      )}

      {showDispatch && (
        <DispatchModal
          leadIds={[...selected]}
          templates={templates}
          onClose={() => setShowDispatch(false)}
        />
      )}
    </div>
  );
}
