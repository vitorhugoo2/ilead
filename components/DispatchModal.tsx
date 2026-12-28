"use client";

import { useState } from "react";
import type { DispatchJob, Template } from "@/lib/types";

interface DispatchModalProps {
  leadIds: string[];
  templates: Template[];
  onClose: () => void;
}

export default function DispatchModal({ leadIds, templates, onClose }: DispatchModalProps) {
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [delayMin, setDelayMin] = useState(20);
  const [delayMax, setDelayMax] = useState(30);
  const [batchSize, setBatchSize] = useState(400);
  const [batchPauseMin, setBatchPauseMin] = useState(3);
  const [dailyLimit, setDailyLimit] = useState(1000);
  const [job, setJob] = useState<DispatchJob | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [nextDelay, setNextDelay] = useState<number | null>(null);

  async function startJob() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/dispatch/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds,
          templateId: templateId || null,
          message: message.trim() || null,
          delayMin,
          delayMax,
          batchSize,
          batchPauseMin,
          dailyLimit,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha ao criar o disparo.");
      setJob(data.job as DispatchJob);
      setStatus(`Disparo criado com ${leadIds.length} leads. Use o botão abaixo para processar envio por envio.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Falha ao criar o disparo.");
    } finally {
      setBusy(false);
    }
  }

  async function processNext() {
    if (!job) return;
    setBusy(true);
    try {
      const res = await fetch("/api/dispatch/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha ao processar.");
      setJob(data.job as DispatchJob);
      setNextDelay(data.nextDelaySeconds ?? null);
      setStatus(
        data.done
          ? "Disparo concluído."
          : data.blocked === "daily_limit"
            ? "Limite diário atingido — o job foi pausado."
            : data.sent
              ? `Enviado. Aguarde ${data.nextDelaySeconds ?? "?"} s antes do próximo (anti-ban).`
              : `Falha no envio: ${data.error ?? "erro desconhecido"}.`
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Falha ao processar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-lg font-bold">Disparar WhatsApp em massa</h2>
          <button onClick={onClose} className="btn-ghost" aria-label="Fechar">
            ✕
          </button>
        </div>

        <p className="mb-4 text-sm text-muted">
          {leadIds.length} lead(s) selecionado(s). O disparo usa a Evolution API
          configurada em /configuracoes.
        </p>

        {!job && (
          <div className="space-y-4">
            <div>
              <label htmlFor="dispatch-template" className="mb-1 block text-sm text-muted">
                Template (opcional — ou escreva a mensagem abaixo)
              </label>
              <select
                id="dispatch-template"
                className="input"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
              >
                <option value="">— Sem template —</option>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dispatch-message" className="mb-1 block text-sm text-muted">
                Mensagem (se não usar template; use {"{nome}"} e {"{cidade}"})
              </label>
              <textarea
                id="dispatch-message"
                className="input min-h-[90px]"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Olá, {nome}! ..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="delay-min" className="mb-1 block text-sm text-muted">
                  Delay mín. (s)
                </label>
                <input
                  id="delay-min"
                  type="number"
                  min={1}
                  className="input"
                  value={delayMin}
                  onChange={(e) => setDelayMin(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="delay-max" className="mb-1 block text-sm text-muted">
                  Delay máx. (s)
                </label>
                <input
                  id="delay-max"
                  type="number"
                  min={1}
                  className="input"
                  value={delayMax}
                  onChange={(e) => setDelayMax(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="batch-size" className="mb-1 block text-sm text-muted">
                  Tamanho do lote
                </label>
                <input
                  id="batch-size"
                  type="number"
                  min={1}
                  className="input"
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="batch-pause" className="mb-1 block text-sm text-muted">
                  Pausa entre lotes (min)
                </label>
                <input
                  id="batch-pause"
                  type="number"
                  min={0}
                  className="input"
                  value={batchPauseMin}
                  onChange={(e) => setBatchPauseMin(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="daily-limit" className="mb-1 block text-sm text-muted">
                  Limite diário
                </label>
                <input
                  id="daily-limit"
                  type="number"
                  min={1}
                  className="input"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(Number(e.target.value))}
                />
              </div>
            </div>
            <p className="text-xs text-muted">
              Aviso: a Evolution API usa conexão não-oficial do WhatsApp. Delay,
              pausa e limite reduzem o risco de banimento, mas não eliminam.
            </p>
            <button onClick={startJob} className="btn-primary w-full" disabled={busy}>
              {busy ? "Criando…" : "Criar disparo"}
            </button>
          </div>
        )}

        {job && (
          <div className="space-y-3">
            <p className="text-sm">
              Status: <strong>{job.status}</strong> — enviados:{" "}
              {job.progress.sent} · falhas: {job.progress.failed} · total:{" "}
              {job.progress.total}
            </p>
            {nextDelay !== null && (
              <p className="text-sm text-muted">
                Próximo envio em ~{nextDelay} s (respeite o delay anti-ban).
              </p>
            )}
            <button
              onClick={processNext}
              className="btn-primary w-full"
              disabled={busy || job.status === "concluído" || job.status === "cancelado"}
            >
              {busy ? "Enviando…" : "Processar próximo envio"}
            </button>
            <p className="text-xs text-muted">
              Em produção, um cron/worker chama /api/dispatch/process respeitando o
              delay. Ver o README.
            </p>
          </div>
        )}

        {status && <p className="mt-3 rounded-md bg-panel2 p-3 text-sm">{status}</p>}
      </div>
    </div>
  );
}
