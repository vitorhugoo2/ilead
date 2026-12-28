"use client";

import { useState } from "react";
import SearchForm from "@/components/SearchForm";
import LeadTable from "@/components/LeadTable";
import type { Lead, LeadInput } from "@/lib/types";

interface SearchResult {
  mock: boolean;
  message?: string;
  warning?: string;
  searchId: string | null;
  total: number;
  saved: number;
  leads: LeadInput[];
}

function resultLead(input: LeadInput, index: number): Lead {
  const now = new Date().toISOString();
  return {
    id: `result-${index}`,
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

export default function BuscarPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState("");

  async function handleSearch(niche: string, city: string, maxResults: number) {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, city, maxResults }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha na busca.");
      setResult(data as SearchResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha na busca.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Nova busca</p>
        <h1 className="page-title mt-1">Buscar leads</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          A busca usa a Places API oficial do Google. Nada de scraping: os
          dados vêm da API, sem duplicar empresa que você já capturou.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[380px_1fr]">
        <SearchForm onSubmit={handleSearch} loading={loading} />

        <div className="space-y-4">
          {error && (
            <div className="rounded-2xl border border-red-900 bg-red-950/80 p-3.5 text-sm text-red-100">
              {error}
            </div>
          )}
          {result && (
            <>
              <div className="card space-y-1 p-4 text-sm">
                <p>
                  <strong>{result.total} lugar(es) encontrado(s)</strong>
                  {result.saved > 0 && ` · ${result.saved} salvo(s) no banco`}
                </p>
                {result.mock && (
                  <p className="rounded bg-yellow-950 px-2 py-1 text-yellow-100">
                    Modo MOCK — estes são leads de exemplo. Configure
                    GOOGLE_PLACES_API_KEY para buscar dados reais.
                  </p>
                )}
                {result.message && !result.mock && <p>{result.message}</p>}
                {result.warning && <p className="text-yellow-200">{result.warning}</p>}
                <p>
                  <a href="/dashboard" className="font-semibold text-accent hover:underline">
                    Ver no dashboard →
                  </a>
                </p>
              </div>
              <LeadTable
                leads={result.leads.map(resultLead)}
                selected={new Set()}
                onToggle={() => {}}
                onToggleAll={() => {}}
              />
            </>
          )}
          {!result && !error && (
            <div className="card flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/12 text-2xl" aria-hidden="true">
                ◎
              </span>
              <h2 className="mt-4 text-lg font-bold text-cream">
                Pronto para encontrar empresas?
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Preencha o nicho e a cidade ao lado e clique em “Buscar
                leads”. Exemplo: “Barbearia” em “Contagem, MG” — empresas sem
                site aparecem destacadas em âmbar.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
