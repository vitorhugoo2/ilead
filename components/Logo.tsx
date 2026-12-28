import Link from "next/link";

/** Marca do iLead: pin de mapa com pulso — "empresa encontrada no mapa". */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-accent text-[#04120b] shadow-[0_8px_24px_-8px_rgba(61,220,151,0.8)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none">
        <path
          d="M12 21s-6.5-5.1-6.5-10.2A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.8C18.5 15.9 12 21 12 21Z"
          fill="currentColor"
          opacity="0.92"
        />
        <circle cx="12" cy="10.6" r="2.6" fill="#3ddc97" />
        <circle cx="12" cy="10.6" r="1.15" fill="#04120b" />
      </svg>
    </span>
  );
}

export default function Logo({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="iLead — início">
      <LogoMark />
      {!compact && (
        <span className="leading-none">
          <span className="block text-[1.35rem] font-extrabold tracking-tight text-cream">
            i<span className="text-accent">Lead</span>
          </span>
          <span className="mt-0.5 block text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Prospecção local
          </span>
        </span>
      )}
    </Link>
  );
}
