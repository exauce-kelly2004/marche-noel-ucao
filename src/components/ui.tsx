import type { ReactNode } from "react";

/** Bandeau de titre des pages intérieures (rouge ou encre, comme dans les maquettes). */
export function PageHero({ kicker, title, children, tone = "red" }: { kicker: string; title: string; children?: ReactNode; tone?: "red" | "ink" }) {
  return (
    <section className={`${tone === "red" ? "bg-red" : "bg-ink"} text-white`}>
      <div className="wrap max-w-[1240px] pb-12 pt-14 lg:pb-16 lg:pt-[72px]">
        <p className="mb-[10px] mt-0 text-[12px] font-bold uppercase tracking-[.2em] text-white/[.82]">{kicker}</p>
        <h1 className="page-h1">{title}</h1>
        {children && <p className="mb-0 mt-[14px] max-w-[640px] text-[17px] text-white/85">{children}</p>}
      </div>
    </section>
  );
}

/** Ticket nominatif avec son vrai QR code (SVG généré côté serveur). */
export function TicketCard({ holderName, number, qr, status = "valid", usedAt }: { holderName: string; number: string; qr: string; status?: "valid" | "used" | "cancelled"; usedAt?: string | null }) {
  return (
    <div className="flex rounded-[16px] bg-white text-left text-ink" style={{ boxShadow: "0 30px 60px -36px rgba(94,6,20,.5)" }}>
      <div className="min-w-0 flex-1 border-r-2 border-dashed border-line px-5 py-[22px] sm:px-6">
        <p className="mb-[6px] mt-0 text-[10px] font-bold uppercase tracking-[.16em] text-ink-2">Marché de Noël 2026</p>
        <p className="mb-2 mt-0 font-script text-[34px] leading-[1.1] text-red">Soirée festive</p>
        <p className="m-0 text-[10px] font-bold uppercase tracking-[.14em] text-ink-2">Au nom de</p>
        <p className="mb-3 mt-[2px] break-words font-serif text-[22px] uppercase">{holderName}</p>
        <p className="m-0 text-[13px] text-ink-2">Vendredi 18.12.2026 · Site Saint-Jean · {number}</p>
      </div>
      <div className="flex w-[124px] flex-none flex-col items-center justify-center gap-[6px] p-3 sm:w-[140px]">
        <div className={`h-[92px] w-[92px] [&>svg]:h-full [&>svg]:w-full ${status === "valid" ? "" : "opacity-25"}`} role="img" aria-label={`QR code du ticket ${number}`} dangerouslySetInnerHTML={{ __html: qr }} />
        {status === "valid" && <span className="text-[10px] font-bold text-success">Valable 1 fois</span>}
        {status === "used" && <span className="text-center text-[10px] font-bold text-ink-2">Déjà utilisé{usedAt ? ` à ${usedAt}` : ""}</span>}
        {status === "cancelled" && <span className="text-[10px] font-bold text-red">Annulé</span>}
      </div>
    </div>
  );
}

export const Star = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="flex-none">
    <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#C8102E" />
  </svg>
);

/** Heure de Cotonou (UTC+1) au format « 20h14 ». */
export function hhmm(d: Date | null | undefined): string | null {
  if (!d) return null;
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(d).replace(":", "h");
}
