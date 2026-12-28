"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

/** Landing ("/") e login são públicos e têm layout próprio; o resto usa o menu interno. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/login") {
    return <main>{children}</main>;
  }
  return (
    <div className="relative min-h-screen">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(61,220,151,0.10),transparent)]"
        aria-hidden="true"
      />
      <Navbar />
      <main className="relative mx-auto max-w-6xl px-4 py-7 sm:px-6">{children}</main>
    </div>
  );
}
