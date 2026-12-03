import Link from "next/link";
import type { ReactNode } from "react";

/** En-tête de page du dashboard. */
export function Head({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {sub && <p className="mb-1 mt-0 text-[13px] text-ink-2">{sub}</p>}
        <h1 className="m-0 font-serif text-[26px] font-semibold tracking-[-.02em] lg:text-[32px]">{title}</h1>
      </div>
      <div className="flex flex-wrap gap-[10px]">{children}</div>
    </div>
  );
}

export function Card({ title, sub, children, className = "" }: { title?: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[18px] border border-[#F1E9E4] bg-white px-5 py-[22px] lg:px-6 ${className}`}>
      {title && <h2 className="mb-[6px] mt-0 font-serif text-[19px] font-semibold tracking-[-.01em]">{title}</h2>}
      {sub && <p className="mb-[14px] mt-0 text-[13px] text-ink-2">{sub}</p>}
      {children}
    </section>
  );
}

const BADGES: Record<string, [string, string]> = {
  paid: ["Payé · publié", "bg-success-bg text-success"],
  pending: ["En attente", "bg-pending-bg text-pending"],
  hidden: ["Masqué", "bg-[#F1ECEA] text-ink-2"],
  cancelled: ["Annulé", "bg-[#F1ECEA] text-ink-2"],
  success: ["Réussi", "bg-success-bg text-success"],
  failed: ["Échoué", "bg-red-50 text-red"],
  valid: ["Valide", "bg-success-bg text-success"],
  used: ["Utilisé", "bg-[#F1ECEA] text-ink-2"],
  approved: ["Approuvée", "bg-success-bg text-success"],
  rejected: ["Refusée", "bg-red-50 text-red"],
  orderPaid: ["Payée", "bg-success-bg text-success"],
};

export function Badge({ status, label }: { status: string; label?: string }) {
  const [text, cls] = BADGES[status] ?? [status, "bg-[#F1ECEA] text-ink-2"];
  return <span className={`inline-block whitespace-nowrap rounded-full px-[10px] py-[5px] text-[12px] font-bold ${cls}`}>{label ?? text}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 border-t border-[#F1E9E4] py-8 text-center text-[14px] text-ink-2">{children}</p>;
}

/** Filtres en pilules (liens avec paramètre d'URL). */
export function Pills({ base, param, current, options }: { base: string; param: string; current: string; options: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-[6px] text-[13px] font-bold">
      {options.map(([value, label]) => (
        <Link key={value} href={value ? `${base}?${param}=${encodeURIComponent(value)}` : base}
          className={`rounded-full px-3 py-[7px] ${current === value ? "bg-red text-white hover:text-white" : "bg-[#F7F3EF] text-ink"}`}>
          {label}
        </Link>
      ))}
    </div>
  );
}

export const th = "px-2 py-[10px] text-left text-[12px] font-bold uppercase tracking-[.06em] text-ink-2";
export const td = "border-t border-[#F1E9E4] px-2 py-3 align-middle text-[14px]";
export const inp = "h-10 w-full rounded-[8px] border border-field bg-white px-[10px] text-[14px] font-medium text-ink focus:border-red focus:outline-none";
export const lab = "flex flex-col gap-[6px] text-[12px] text-ink-2";
export const btnGhost = "inline-flex h-10 items-center rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink";

export const dateFr = (d: Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(d) : "—";
