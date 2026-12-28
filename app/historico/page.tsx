"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";
import type { DispatchJob, MessageLog } from "@/lib/types";

export default function HistoricoPage() {
  const configured = isSupabaseConfigured();
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [jobs, setJobs] = useState<DispatchJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setNotice("");
    if (!configured) {
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const { data: logData, error: logError } = await supabase
      .from("message_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (logError) setNotice(`Não consegui carregar o histórico: ${logError.message}`);
    else setLogs((logData ?? []) as MessageLog[]);

    const { data: jobData } = await supabase
      .from("dispatch_jobs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    setJobs((jobData ?? []) as DispatchJob[]);
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function processNext(jobId: string) {
    setProcessing(jobId);
    setNotice("");
    try {
      const res = await fetch("/api/dispatch/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha ao processar.");
      if (data.done) setNotice("Disparo concluído.");
      else if (data.blocked === "daily_limit") setNotice("Limite diário atingido — job pausado.");
      else if (data.paused) setNotice("Job pausado.");
      else
        setNotice(
          data.sent
            ? `Enviado. Próximo em ~${data.nextDelaySeconds ?? "?"} s (anti-ban).`
            : `Falha no envio: ${data.error ?? "erro desconhecido"}.`
        );
      await loadAll();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha ao processar.");
    } finally {
      setProcessing(null);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="page-title">Histórico</h1>

      {!configured && (
        <div className="rounded-md border border-yellow-800 bg-yellow-950 p-4 text-sm text-yellow-100">
          <strong>Modo demonstração.</strong> Sem Supabase configurado não há
          histórico de envios para mostrar.
        </div>
      )}

      {notice && (
        <div className="rounded-md border border-border bg-panel2 p-3 text-sm">{notice}</div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Disparos em massa</h2>
        {loading ? (
          <p className="text-muted">Carregando…</p>
        ) : jobs.length === 0 ? (
          <p className="text-muted">Nenhum disparo criado ainda.</p>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="text-sm">
                  <p>
                    <strong>{job.status}</strong> — enviados {job.progress.sent} ·
                    falhas {job.progress.failed} · total {job.progress.total}
                  </p>
                  <p className="text-xs text-muted">
                    Criado em {new Date(job.created_at).toLocaleString("pt-BR")} · delay{" "}
                    {job.delay_min_s}–{job.delay_max_s}s · lote {job.batch_size} · pausa{" "}
                    {job.batch_pause_min} min · limite diário {job.daily_limit}
                  </p>
                </div>
                <button
                  onClick={() => processNext(job.id)}
                  className="btn-secondary"
                  disabled={
                    processing === job.id ||
                    job.status === "concluído" ||
                    job.status === "cancelado"
                  }
                >
                  {processing === job.id ? "Enviando…" : "Processar próximo envio"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Envios de WhatsApp</h2>
        {loading ? (
          <p className="text-muted">Carregando…</p>
        ) : logs.length === 0 ? (
          <p className="text-muted">Nenhum envio registrado ainda.</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="p-3">Data</th>
                  <th className="p-3">Telefone</th>
                  <th className="p-3">Mensagem</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Erro</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border last:border-0">
                    <td className="whitespace-nowrap p-3">
                      {new Date(log.created_at).toLocaleString("pt-BR")}
                    </td>
                    <td className="whitespace-nowrap p-3">{log.phone}</td>
                    <td className="max-w-xs truncate p-3" title={log.message}>
                      {log.message}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          log.status === "sucesso"
                            ? "bg-accent text-black"
                            : "bg-red-900 text-red-100"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted">{log.error || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
