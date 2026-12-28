import type { LeadInput } from "./types";

/**
 * Leads de demonstração usados pelo MODO MOCK (quando não há chave da
 * Places API) e pelo botão "Ver exemplo" do dashboard.
 * São empresas fictícias, mas realistas, para testar o fluxo sem gastar a API.
 */
const MOCK_NAMES = [
  "Clínica Odonto Sorriso",
  "Studio Bella Unhas",
  "Academia Corpo em Forma",
  "Pizzaria Forno Mineiro",
  "Pet Shop Amigo Fiel",
  "Contábil Exata Assessoria",
  "Auto Mecânica do Zé",
  "Floricultura Girassol",
  "Mercado Bom Preço",
  "Ótica Visão Clara",
];

export function generateMockLeads(
  niche: string,
  city: string,
  count = 8
): LeadInput[] {
  const cleanCity = city.trim() || "Belo Horizonte";
  const total = Math.max(1, Math.min(count, MOCK_NAMES.length));

  return MOCK_NAMES.slice(0, total).map((name, i) => {
    const phone = `(31) 9${String(8000 + i * 137).padStart(4, "0")}-${String(
      1000 + i * 271
    ).padStart(4, "0")}`;
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return {
      place_id: `mock-${slug}-${cleanCity
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}`,
      name,
      phone,
      city: cleanCity,
      website: `https://www.${slug}.com.br`,
      url: `https://www.google.com/maps/place/${encodeURIComponent(name)}`,
      rating: 3.8 + ((i * 7) % 12) / 10,
      user_ratings_total: 12 + i * 23,
      email: null,
      instagram: null,
      linkedin: null,
    };
  });
}

/** Exemplo fixo para a página inicial quando o Supabase não está configurado. */
export function getDemoLeads(): LeadInput[] {
  return generateMockLeads("Clínica Odontológica", "Belo Horizonte, MG", 8);
}
