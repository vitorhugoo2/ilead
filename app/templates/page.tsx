"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";
import { SEED_TEMPLATES } from "@/lib/templates";
import type { Template } from "@/lib/types";
import TemplateEditor, { type TemplateDraft } from "@/components/TemplateEditor";

function seedAsTemplates(): Template[] {
  const now = new Date().toISOString();
  return SEED_TEMPLATES.map((seed, i) => ({
    id: `seed-${i + 1}`,
    user_id: "demo",
    name: seed.name,
    category: seed.category,
    content: seed.content,
    tags: seed.tags,
    created_at: now,
  }));
}

type Editing = Template | "new" | null;

export default function TemplatesPage() {
  const configured = isSupabaseConfigured();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [editing, setEditing] = useState<Editing>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [hasSeedsToImport, setHasSeedsToImport] = useState(false);

  const loadTemplates = useCallback(async () => {
    if (!configured) {
      setTemplates(seedAsTemplates());
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("templates")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      setNotice(`Não consegui carregar os templates: ${error.message}`);
      return;
    }
    const rows = (data ?? []) as Template[];
    setTemplates(rows);
    if (rows.length === 0) {
      const { count } = await supabase
        .from("default_templates")
        .select("id", { count: "exact", head: true });
      setHasSeedsToImport((count ?? 0) > 0);
    } else {
      setHasSeedsToImport(false);
    }
  }, [configured]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  async function importSeeds() {
    setSaving(true);
    setNotice("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Faça login para importar.");
      const { error } = await supabase.from("templates").insert(
        SEED_TEMPLATES.map((seed) => ({ ...seed, user_id: user.id }))
      );
      if (error) throw error;
      setNotice("Modelos iniciais importados.");
      await loadTemplates();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha ao importar.");
    } finally {
      setSaving(false);
    }
  }

  async function saveTemplate(draft: TemplateDraft) {
    setSaving(true);
    setNotice("");
    try {
      if (!configured) {
        if (editing === "new") {
          setTemplates((prev) => [
            ...prev,
            {
              id: `local-${Date.now()}`,
              user_id: "demo",
              created_at: new Date().toISOString(),
              ...draft,
            },
          ]);
        } else if (editing) {
          setTemplates((prev) =>
            prev.map((tpl) => (tpl.id === editing.id ? { ...tpl, ...draft } : tpl))
          );
        }
        setNotice("Template salvo localmente (modo demonstração — sem banco).");
        setEditing(null);
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Faça login para salvar.");
      if (editing === "new") {
        const { error } = await supabase
          .from("templates")
          .insert({ ...draft, user_id: user.id });
        if (error) throw error;
      } else if (editing) {
        const { error } = await supabase
          .from("templates")
          .update(draft)
          .eq("id", editing.id);
        if (error) throw error;
      }
      setEditing(null);
      await loadTemplates();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTemplate(id: string) {
    if (!window.confirm("Excluir este template?")) return;
    if (!configured) {
      setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
      return;
    }
    const { error } = await createClient().from("templates").delete().eq("id", id);
    if (error) setNotice(`Não consegui excluir: ${error.message}`);
    else await loadTemplates();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Templates de WhatsApp</h1>
          <p className="text-sm text-muted">
            Mensagens com as variáveis {"{nome}"} e {"{cidade}"}, com preview estilo
            conversa.
          </p>
        </div>
        <button onClick={() => setEditing("new")} className="btn-primary">
          Novo template
        </button>
      </div>

      {!configured && (
        <div className="rounded-md border border-yellow-800 bg-yellow-950 p-4 text-sm text-yellow-100">
          <strong>Modo demonstração.</strong> Os 4 modelos abaixo estão salvos só
          nesta tela. Configure o Supabase para guardá-los no banco.
        </div>
      )}

      {notice && (
        <div className="rounded-md border border-border bg-panel2 p-3 text-sm">{notice}</div>
      )}

      {hasSeedsToImport && (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm">
            Você ainda não tem templates. Quer importar os 4 modelos iniciais?
          </p>
          <button onClick={importSeeds} className="btn-secondary" disabled={saving}>
            {saving ? "Importando…" : "Importar modelos iniciais"}
          </button>
        </div>
      )}

      {editing && (
        <TemplateEditor
          initial={editing === "new" ? null : editing}
          onSave={saveTemplate}
          onCancel={() => setEditing(null)}
          saving={saving}
        />
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {templates.map((tpl) => (
          <div key={tpl.id} className="card space-y-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{tpl.name}</h2>
                <p className="text-xs text-muted">
                  {tpl.category}
                  {tpl.tags.length > 0 && ` · ${tpl.tags.join(", ")}`}
                </p>
              </div>
              <span className="rounded-full bg-panel2 px-2 py-0.5 text-xs text-muted">
                {tpl.category}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm text-neutral-200">{tpl.content}</p>
            <div className="flex gap-2">
              <button onClick={() => setEditing(tpl)} className="btn-secondary text-xs">
                Editar
              </button>
              <button onClick={() => deleteTemplate(tpl.id)} className="btn-ghost text-xs">
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {templates.length === 0 && !editing && (
        <p className="text-muted">Nenhum template ainda.</p>
      )}
    </div>
  );
}
