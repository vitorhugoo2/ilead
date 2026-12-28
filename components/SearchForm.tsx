"use client";

import { useState } from "react";

interface SearchFormProps {
  onSubmit: (niche: string, city: string, maxResults: number) => void;
  loading: boolean;
}

export default function SearchForm({ onSubmit, loading }: SearchFormProps) {
  const [niche, setNiche] = useState("Clínica Odontológica");
  const [city, setCity] = useState("Belo Horizonte, MG");
  const [maxResults, setMaxResults] = useState(20);

  return (
    <form
      className="card h-fit space-y-4 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(niche, city, maxResults);
      }}
    >
      <div>
        <h2 className="text-lg font-bold text-cream">Onde procurar?</h2>
        <p className="mt-1 text-sm text-muted">
          Nicho + cidade. O resto o iLead organiza para você.
        </p>
      </div>
      <div>
        <label htmlFor="niche" className="mb-1.5 block text-sm font-semibold text-neutral-200">
          Nicho / segmento
        </label>
        <input
          id="niche"
          className="input"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Ex.: Clínica Odontológica"
          required
        />
      </div>
      <div>
        <label htmlFor="city" className="mb-1.5 block text-sm font-semibold text-neutral-200">
          Cidade
        </label>
        <input
          id="city"
          className="input"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ex.: Belo Horizonte, MG"
          required
        />
      </div>
      <div>
        <label htmlFor="maxResults" className="mb-1.5 block text-sm font-semibold text-neutral-200">
          Limite de resultados (máx. 60)
        </label>
        <input
          id="maxResults"
          className="input"
          type="number"
          min={1}
          max={60}
          value={maxResults}
          onChange={(e) => setMaxResults(Number(e.target.value))}
        />
        <p className="mt-1 text-xs text-muted">
          A Places API devolve até 20 lugares por página; o app pagina sozinho até o limite.
        </p>
      </div>
      <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading}>
        {loading ? "Buscando empresas…" : "Buscar leads →"}
      </button>
    </form>
  );
}
