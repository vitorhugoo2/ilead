"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";
import type { WorkspaceSettings } from "@/lib/types";

export default function ConfiguracoesPage() {
  const configured = isSupabaseConfigured();
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookToken, setWebhookToken] = useState("");
  const [evolutionUrl, setEvolutionUrl] = useState("");
  const [evolutionKey, setEvolutionKey] = useState("");
  const [evolutionInstance, setEvolutionInstance] = useState("");
  const [evolutionAutoSend, setEvolutionAutoSend] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const loadSettings = useCallback(async () => {
    if (!configured) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("workspace_settings")
      .select("*")
      .eq("user_id", user.id)
      .single();
    if (data) {
      const s = data as WorkspaceSettings;
      setWebhookUrl(s.webhook_url ?? "");
      setWebhookToken(s.webhook_token ?? "");
      setEvolutionUrl(s.evolution_url ?? "");
      setEvolutionKey(s.evolution_key ?? "");
      setEvolutionInstance(s.evolution_instance ?? "");
      setEvolutionAutoSend(s.evolution_auto_send);
    }
  }, [configured]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      if (!configured) {
        setNotice("Configure o Supabase para salvar as configurações.");
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Faça login para salvar.");
      const { error } = await supabase.from("workspace_settings").upsert({
        user_id: user.id,
        webhook_url: webhookUrl.trim() || null,
        webhook_token: webhookToken.trim() || null,
        evolution_url: evolutionUrl.trim() || null,
        evolution_key: evolutionKey.trim() || null,
        evolution_instance: evolutionInstance.trim() || null,
        evolution_auto_send: evolutionAutoSend,
      });
      if (error) throw error;
      setNotice("Configurações salvas.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="page-title">Configurações</h1>

      <div className="rounded-md border border-yellow-800 bg-yellow-950 p-4 text-sm text-yellow-100">
        <strong>Atenção às credenciais.</strong> Webhook token e chave da Evolution
        ficam guardados no seu próprio banco (tabela workspace_settings), com acesso
        restrito ao seu usuário pelo RLS. Para produção, considere criptografar
        esses campos (ex.: Supabase Vault) em vez de texto simples.
      </div>

      {!configured && (
        <div className="rounded-md border border-yellow-800 bg-yellow-950 p-4 text-sm text-yellow-100">
          <strong>Modo demonstração.</strong> O Supabase não está configurado; os
          campos abaixo não serão salvos.
        </div>
      )}

      {notice && (
        <div className="rounded-md border border-border bg-panel2 p-3 text-sm">{notice}</div>
      )}

      <form onSubmit={saveSettings} className="card space-y-5 p-5">
        <section className="space-y-3">
          <h2 className="font-semibold">Webhook de saída</h2>
          <p className="text-xs text-muted">
            O botão “Enviar webhook” manda {"{"}“leads”: [...]{"}"} para esta URL
            (n8n, Make ou seu CRM). Token opcional, enviado como Bearer.
          </p>
          <div>
            <label htmlFor="webhook-url" className="mb-1 block text-sm text-muted">
              URL do webhook
            </label>
            <input
              id="webhook-url"
              className="input"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://seu-n8n.exemplo.com/webhook/leads"
            />
          </div>
          <div>
            <label htmlFor="webhook-token" className="mb-1 block text-sm text-muted">
              Token (Bearer)
            </label>
            <input
              id="webhook-token"
              className="input"
              type="password"
              value={webhookToken}
              onChange={(e) => setWebhookToken(e.target.value)}
              placeholder="token opcional"
            />
          </div>
        </section>

        <section className="space-y-3 border-t border-border pt-5">
          <h2 className="font-semibold">Evolution API (WhatsApp)</h2>
          <p className="text-xs text-muted">
            Servidor Evolution API instalado por você. O disparo usa{" "}
            <code>POST {"{base}"}/message/sendText/{"{instância}"}</code> com a
            apikey global. A Evolution usa conexão não-oficial do WhatsApp: disparo
            em massa sempre tem risco de banimento do número.
          </p>
          <div>
            <label htmlFor="evo-url" className="mb-1 block text-sm text-muted">
              Base URL
            </label>
            <input
              id="evo-url"
              className="input"
              value={evolutionUrl}
              onChange={(e) => setEvolutionUrl(e.target.value)}
              placeholder="https://sua-evolution.exemplo.com"
            />
          </div>
          <div>
            <label htmlFor="evo-key" className="mb-1 block text-sm text-muted">
              API key global
            </label>
            <input
              id="evo-key"
              className="input"
              type="password"
              value={evolutionKey}
              onChange={(e) => setEvolutionKey(e.target.value)}
              placeholder="sua apikey"
            />
          </div>
          <div>
            <label htmlFor="evo-instance" className="mb-1 block text-sm text-muted">
              Instância
            </label>
            <input
              id="evo-instance"
              className="input"
              value={evolutionInstance}
              onChange={(e) => setEvolutionInstance(e.target.value)}
              placeholder="nome da instância conectada"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={evolutionAutoSend}
              onChange={(e) => setEvolutionAutoSend(e.target.checked)}
            />
            Enviar boas-vindas automaticamente ao capturar um lead novo (com fila e
            delay — nunca em paralelo)
          </label>
        </section>

        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {saving ? "Salvando…" : "Salvar configurações"}
        </button>
      </form>
    </div>
  );
}
