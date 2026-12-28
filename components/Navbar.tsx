"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import Logo from "./Logo";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/buscar", label: "Buscar leads" },
  { href: "/templates", label: "Templates" },
  { href: "/historico", label: "Histórico" },
  { href: "/configuracoes", label: "Configurações" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <div className="mr-2">
          <Logo href="/dashboard" />
        </div>
        <nav className="order-3 flex w-full flex-nowrap gap-1 overflow-x-auto pb-1 sm:order-none sm:w-auto sm:flex-1 sm:flex-wrap sm:overflow-visible sm:pb-0" aria-label="Principal">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition duration-200 ${
                  active
                    ? "bg-accent font-bold text-[#04120b]"
                    : "font-medium text-neutral-200 hover:bg-panel2 hover:text-cream"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <button onClick={handleLogout} className="btn-ghost ml-auto text-sm font-semibold sm:ml-0">
          Sair
        </button>
      </div>
    </header>
  );
}
