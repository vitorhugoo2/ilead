"use client";

import { formatPhoneDisplay } from "@/lib/phone";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/types";

interface LeadTableProps {
  leads: Lead[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onStatusChange?: (id: string, status: LeadStatus) => void;
}

const STATUS_COLORS: Record<LeadStatus, string> = {
  novo: "bg-neutral-700 text-neutral-100",
  "contato feito": "bg-blue-900 text-blue-100",
  proposta: "bg-yellow-900 text-yellow-100",
  negociação: "bg-orange-900 text-orange-100",
  fechado: "bg-accent text-black",
  perdido: "bg-red-900 text-red-100",
};

export default function LeadTable({
  leads,
  selected,
  onToggle,
  onToggleAll,
  onStatusChange,
}: LeadTableProps) {
  const allSelected = leads.length > 0 && leads.every((lead) => selected.has(lead.id));

  if (leads.length === 0) {
    return (
      <div className="card flex flex-col items-center p-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/12 text-2xl" aria-hidden="true">
          ◎
        </span>
        <h2 className="mt-4 text-lg font-bold text-cream">Nenhum lead por aqui ainda</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          Faça sua primeira busca por nicho e cidade e as empresas da região
          aparecem aqui, prontas para organizar.
        </p>
        <a href="/buscar" className="btn-primary mt-5">
          Buscar leads →
        </a>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-black/20 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            <th className="p-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                aria-label="Selecionar todos"
                className="h-4 w-4 accent-[#3ddc97]"
              />
            </th>
            <th className="p-3">Nome</th>
            <th className="p-3">Telefone</th>
            <th className="p-3">Cidade</th>
            <th className="p-3">Site</th>
            <th className="p-3">Avaliação</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-b border-border/70 transition duration-150 last:border-0 hover:bg-panel2/80">
              <td className="p-3">
                <input
                  type="checkbox"
                  checked={selected.has(lead.id)}
                  onChange={() => onToggle(lead.id)}
                  aria-label={`Selecionar ${lead.name}`}
                  className="h-4 w-4 accent-[#3ddc97]"
                />
              </td>
              <td className="p-3 font-medium">
                {lead.name}
                {lead.url && (
                  <a
                    href={lead.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-2 text-xs font-semibold text-accent hover:underline"
                  >
                    Maps
                  </a>
                )}
              </td>
              <td className="p-3 whitespace-nowrap">{formatPhoneDisplay(lead.phone)}</td>
              <td className="p-3">{lead.city || "—"}</td>
              <td className="p-3">
                {lead.website ? (
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-white/8 px-2.5 py-1 text-xs font-semibold text-neutral-200 transition hover:bg-accent/15 hover:text-accent"
                  >
                    site ↗
                  </a>
                ) : (
                  <span className="rounded-full bg-signal px-2.5 py-1 text-[0.68rem] font-extrabold uppercase tracking-wide text-[#2a1c00]">
                    sem site
                  </span>
                )}
              </td>
              <td className="p-3 whitespace-nowrap">
                {lead.rating ? `★ ${lead.rating.toFixed(1)}` : "—"}
                {lead.user_ratings_total ? ` (${lead.user_ratings_total})` : ""}
              </td>
              <td className="p-3">
                {onStatusChange ? (
                  <select
                    value={lead.status}
                    onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_COLORS[lead.status] ?? STATUS_COLORS.novo}`}
                    aria-label={`Status de ${lead.name}`}
                  >
                    {LEAD_STATUSES.map((status) => (
                      <option key={status} value={status} className="bg-panel text-neutral-100">
                        {status}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_COLORS[lead.status] ?? STATUS_COLORS.novo}`}
                  >
                    {lead.status}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
