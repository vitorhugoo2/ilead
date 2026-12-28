import type { Lead } from "./types";

export const CSV_FIELDS = [
  "name",
  "phone",
  "city",
  "website",
  "url",
  "capturedAt",
  "updatedAt",
  "email",
  "rating",
] as const;

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Converte leads para CSV. Cabeçalho: name,phone,city,website,url,capturedAt,updatedAt,email,rating. */
export function leadsToCsv(leads: Lead[]): string {
  const header = CSV_FIELDS.join(",");
  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.phone,
      lead.city,
      lead.website,
      lead.url,
      lead.captured_at,
      lead.updated_at,
      lead.email,
      lead.rating,
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return [header, ...rows].join("\n");
}

/** Data local no formato AAAA-MM-DD (sem depender de UTC). */
export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Nome do arquivo CSV no padrão `<busca> - <AAAA-MM-DD>.csv`.
 * Sem busca conhecida, usa "leads".
 */
export function csvFileName(searchLabel?: string | null): string {
  const base = (searchLabel || "leads").trim().slice(0, 180) || "leads";
  const safe = base.replace(/[\\/:*?"<>|]/g, "-");
  return `${safe} - ${localDateString()}.csv`;
}
