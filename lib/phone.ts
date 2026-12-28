/**
 * Sanitização de telefone brasileiro, seguindo o padrão do mercado:
 * - remove tudo que não é dígito;
 * - 10 ou 11 dígitos (DDD + número) → prefixa "55";
 * - 12 ou 13 dígitos começando com "55" → aceita como está;
 * - qualquer outra coisa → null (número inválido).
 */
export function sanitizeBrazilianPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  if (
    (digits.length === 12 || digits.length === 13) &&
    digits.startsWith("55")
  ) {
    return digits;
  }
  return null;
}

/** Formata (31) 99999-8888 para exibição; devolve o original se não der para formatar. */
export function formatPhoneDisplay(raw: string | null | undefined): string {
  if (!raw) return "—";
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("55") ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return raw;
}
