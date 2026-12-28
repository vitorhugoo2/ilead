"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") {
      setMode("signup");
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setInfo(
          "Conta criada. Se a confirmação de e-mail estiver ativa no Supabase, confirme o e-mail antes de entrar."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Falha na autenticação."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div className="map-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 left-[-8%] h-[380px] w-[380px] rounded-full bg-accent/15 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <section className="hidden lg:block">
          <Logo href="/" />
          <h1 className="mt-10 max-w-md text-5xl font-extrabold leading-[1.05] tracking-tight text-cream">
            Seus próximos clientes já estão <span className="text-accent">no mapa</span>.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Encontre empresas locais, veja quem ainda não tem site e prepare a
            abordagem pelo WhatsApp — com organização e sem spam.
          </p>
          <ul className="mt-8 space-y-3 text-neutral-200">
            {[
              "Busca por nicho e cidade na Places API oficial",
              "Destaque para empresas sem site próprio",
              "Leads, status e histórico na sua conta",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-extrabold text-accent">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-md space-y-4">
          <div className="flex items-center justify-between lg:hidden">
            <Logo href="/" />
            <Link href="/" className="btn-ghost text-sm font-semibold">
              ← Voltar
            </Link>
          </div>
          <div className="rise">
            <h2 className="text-3xl font-extrabold tracking-tight text-cream">
              {mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}
            </h2>
            <p className="mt-2 text-muted">
              {mode === "login"
                ? "Entre para ver seus leads e fazer novas buscas."
                : "Leva menos de um minuto para começar a prospectar."}
            </p>
          </div>

      <form onSubmit={handleSubmit} className="glass-panel rise rise-1 space-y-4 rounded-[1.5rem] p-6">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-neutral-200">
            E-mail
          </label>
          <input
            id="email"
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-neutral-200">
            Senha
          </label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="mín. 6 caracteres"
            required
            minLength={6}
          />
        </div>
        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={busy || !configured}>
          {busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}
        </button>
        <button
          type="button"
          className="btn-ghost w-full text-center"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login"
            ? "Ainda não tem conta? Criar conta"
            : "Já tem conta? Entrar"}
        </button>
      </form>
          <p className="hidden text-center text-sm text-muted lg:block">
            <Link href="/" className="font-semibold text-accent hover:underline">
              ← Voltar para a página inicial
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
