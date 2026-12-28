import "./globals.css";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "iLead — encontre clientes locais no mapa",
  description:
    "O iLead encontra empresas locais no Google Places, mostra quem ainda não tem site, organiza os leads e prepara a abordagem pelo WhatsApp.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-base font-sans text-neutral-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
