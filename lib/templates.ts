import type { TemplateCategory } from "./types";

/**
 * Templates iniciais de mensagem para WhatsApp.
 * Textos escritos do zero para este projeto (não copiados de terceiros).
 * Variáveis disponíveis: {nome} e {cidade}.
 */
export interface SeedTemplate {
  name: string;
  category: TemplateCategory;
  content: string;
  tags: string[];
}

export const SEED_TEMPLATES: SeedTemplate[] = [
  {
    name: "Primeiro Contato (Google Maps)",
    category: "Vendas",
    content:
      "Olá, {nome}! Tudo bem? Encontrei a empresa de vocês no Google Maps, aqui em {cidade}, e gostaria de apresentar um serviço que ajuda empresas da região a receber mais clientes pelo WhatsApp. Posso te mandar uma explicação rápida?",
    tags: ["primeiro contato", "google maps"],
  },
  {
    name: "Apresentação Comercial",
    category: "Vendas",
    content:
      "Olá, {nome}! Trabalho com prospecção para empresas de {cidade}. Vi o perfil de vocês no Google e acredito que consigo ajudar a trazer mais orçamentos por mês. Quer que eu mostre como funciona, sem compromisso?",
    tags: ["apresentação", "comercial"],
  },
  {
    name: "Follow-up de Proposta",
    category: "Vendas",
    content:
      "Olá, {nome}! Passando para saber se você conseguiu ver a proposta que enviei para a empresa em {cidade}. Fico à disposição para tirar qualquer dúvida e ajustar as condições, se precisar.",
    tags: ["follow-up", "proposta"],
  },
  {
    name: "Cobrança Amigável",
    category: "Cobrança",
    content:
      "Olá, {nome}! Tudo bem? Passando para lembrar da fatura que venceu recentemente da empresa em {cidade}. Se já foi paga, pode desconsiderar esta mensagem. Caso precise de segunda via ou de um novo prazo, me avisa por aqui.",
    tags: ["cobrança", "fatura"],
  },
];

/** Lead fictício usado no preview do template (simulador de conversa). */
export const PREVIEW_LEAD = { name: "Ana Souza", city: "Belo Horizonte" };

/** Substitui {nome} e {cidade} pelo nome/cidade do lead. */
export function renderTemplate(
  content: string,
  lead: { name: string; city?: string | null }
): string {
  return content
    .replaceAll("{nome}", lead.name)
    .replaceAll("{cidade}", lead.city || "sua cidade");
}
