"use client";

import { useState } from "react";
import { TEMPLATE_CATEGORIES, type Template, type TemplateCategory } from "@/lib/types";
import WhatsAppPreview from "./WhatsAppPreview";

export interface TemplateDraft {
  name: string;
  category: TemplateCategory;
  content: string;
  tags: string[];
}

interface TemplateEditorProps {
  initial?: Template | null;
  onSave: (draft: TemplateDraft) => Promise<void> | void;
  onCancel: () => void;
  saving: boolean;
}

export default function TemplateEditor({
  initial,
  onSave,
  onCancel,
  saving,
}: TemplateEditorProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<TemplateCategory>(
    initial?.category ?? "Vendas"
  );
  const [content, setContent] = useState(initial?.content ?? "");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <form
        className="card space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave({
            name: name.trim(),
            category,
            content,
            tags: tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          });
        }}
      >
        <div>
          <label htmlFor="tpl-name" className="mb-1 block text-sm text-muted">
            Nome
          </label>
          <input
            id="tpl-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Primeiro Contato"
            required
          />
        </div>
        <div>
          <label htmlFor="tpl-category" className="mb-1 block text-sm text-muted">
            Categoria
          </label>
          <select
            id="tpl-category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value as TemplateCategory)}
          >
            {TEMPLATE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tpl-content" className="mb-1 block text-sm text-muted">
            Mensagem (use {"{nome}"} e {"{cidade}"} como variáveis)
          </label>
          <textarea
            id="tpl-content"
            className="input min-h-[140px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Olá, {nome}! Tudo bem? ..."
            required
          />
          <p className="mt-1 text-xs text-muted">
            Formatação do WhatsApp: *negrito*, _itálico_, ~riscado~, `mono`.
          </p>
        </div>
        <div>
          <label htmlFor="tpl-tags" className="mb-1 block text-sm text-muted">
            Tags (separadas por vírgula)
          </label>
          <input
            id="tpl-tags"
            className="input"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="primeiro contato, google maps"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1" disabled={saving}>
            {saving ? "Salvando…" : "Salvar template"}
          </button>
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </form>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-muted">Preview ao vivo</h3>
        <WhatsAppPreview content={content || "Digite a mensagem para ver o preview…"} />
      </div>
    </div>
  );
}
