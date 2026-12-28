"use client";

import { PREVIEW_LEAD, renderTemplate } from "@/lib/templates";

/** Formata *negrito*, _itálico_ e `mono` no estilo do WhatsApp. */
function formatWhatsAppText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*[^*]+\*|_[^_]+_|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <strong key={i}>{part.slice(1, -1)}</strong>;
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={i} className="rounded bg-black/30 px-1">{part.slice(1, -1)}</code>;
    }
    return <span key={i}>{part}</span>;
  });
}

interface WhatsAppPreviewProps {
  content: string;
  leadName?: string;
  leadCity?: string | null;
}

/** Simulador de conversa: mostra a mensagem numa bolha, com as variáveis preenchidas. */
export default function WhatsAppPreview({
  content,
  leadName = PREVIEW_LEAD.name,
  leadCity = PREVIEW_LEAD.city,
}: WhatsAppPreviewProps) {
  const rendered = renderTemplate(content, { name: leadName, city: leadCity });
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  return (
    <div className="rounded-lg bg-[#0b141a] p-4">
      <div className="mb-3 flex items-center gap-2 border-b border-white/10 pb-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent font-bold text-black">
          {leadName.charAt(0)}
        </span>
        <div>
          <p className="text-sm font-semibold text-white">{leadName}</p>
          <p className="text-xs text-white/60">online</p>
        </div>
      </div>
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-lg rounded-tr-none bg-[#005c4b] px-3 py-2 text-sm text-white shadow">
          <p className="whitespace-pre-wrap break-words">
            {formatWhatsAppText(rendered)}
          </p>
          <p className="mt-1 text-right text-[11px] text-white/60">{time} ✓✓</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-white/50">
        Preview com o lead de exemplo “{leadName}” ({leadCity}).
      </p>
    </div>
  );
}
