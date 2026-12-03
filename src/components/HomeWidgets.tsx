"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { DAYS, PROGRAM_TYPES } from "@/lib/constants";

// ── Compte à rebours ─────────────────────────────────────────────────────
export function Countdown({ target }: { target: string }) {
  // null au premier rendu : évite tout écart serveur/navigateur.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const p = (n: number) => String(n).padStart(2, "0");
  let diff = now === null ? null : Math.max(0, Date.parse(target) - now);
  const parts: [string, string][] = [["Jours", "--"], ["Heures", "--"], ["Minutes", "--"], ["Secondes", "--"]];
  if (diff !== null) {
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    [d, h, m, Math.floor(diff / 1e3)].forEach((v, i) => (parts[i][1] = p(v)));
  }
  return (
    <div role="timer" aria-label="Temps restant avant l'ouverture" className="grid grid-cols-4 gap-2 lg:gap-4">
      {parts.map(([label, v], i) => (
        // Étiquette cadeau suspendue à sa ficelle ; les secondes en rouge.
        <div key={label} className="tag-swing flex flex-col items-center" style={{ animationDelay: `${-i * 1.3}s` }}>
          <span aria-hidden className="h-4 w-px bg-ink/25 lg:h-5" />
          <div
            className={`relative w-full pb-3 pt-6 text-center lg:pb-4 lg:pt-7 ${i === 3 ? "bg-red text-white" : "bg-frost text-red"}`}
            style={{ clipPath: "polygon(22% 0, 78% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)", borderRadius: "0 0 14px 14px" }}
          >
            <span aria-hidden className={`absolute left-1/2 top-[7px] h-[7px] w-[7px] -translate-x-1/2 rounded-full ${i === 3 ? "bg-white/90" : "bg-white shadow-[inset_0_0_0_1.5px_rgba(28,20,22,.2)]"}`} />
            <div className="font-serif text-[34px] font-semibold leading-none tabular-nums lg:text-[52px]">{v}</div>
            <div className={`mt-[6px] text-[10px] font-bold lg:text-[12px] ${i === 3 ? "text-white/85" : "text-ink-2"}`}>{label.toLowerCase()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Programme (aperçu accueil) ───────────────────────────────────────────
export type ProgRow = { id: string; day: string; startTime: string; endTime: string | null; title: string; description: string; place: string; type: keyof typeof PROGRAM_TYPES };

export function ProgramDays({ items }: { items: ProgRow[] }) {
  const [day, setDay] = useState(0);
  const rows = items.filter((i) => i.day === DAYS[day].key);
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[4fr_8fr] lg:gap-[72px]">
      <div>
        <p className="kick">Le programme</p>
        <h2 className="h2 !mb-[18px]">Trois jours, jour après jour.</h2>
        <p className="mb-8 mt-0 text-[16px] leading-[1.7] text-ink-2">Choisissez une journée pour voir ses temps forts.</p>
        <div role="tablist" aria-label="Jour du programme" className="flex flex-col border-t border-line">
          {DAYS.map((d, i) => (
            <button
              key={d.key}
              type="button"
              role="tab"
              aria-selected={day === i}
              onClick={() => setDay(i)}
              className={`flex items-baseline gap-[18px] border-0 border-b border-solid border-line bg-transparent py-[18px] text-left transition-colors ${day === i ? "text-red" : "text-ink"}`}
            >
              <span className="min-w-14 font-serif text-[40px] leading-none">{d.num}</span>
              <span className="text-[16px] font-bold">{d.label}</span>
              <span className={`ml-auto text-[20px] transition-opacity ${day === i ? "opacity-100" : "opacity-0"}`} aria-hidden>→</span>
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-[420px] rounded-[20px] bg-frost px-6 py-9 lg:px-12 lg:py-11" role="tabpanel">
        <p className="mb-1 mt-0 text-[12px] font-bold uppercase tracking-[.18em] text-red">{DAYS[day].label}</p>
        <p className="mb-7 mt-0 font-serif text-[32px]">{DAYS[day].sub}</p>
        {rows.length === 0 ? (
          <div key={day} className="reveal flex items-center gap-6 border-t border-[#E8DDD6] py-7">
            <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden className="flex-none"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#C8102E" /></svg>
            <div>
              <p className="mb-1 mt-0 font-serif text-[24px]">Le programme se dévoile bientôt</p>
              <p className="m-0 text-[15px] text-ink-2">Les horaires des jeux, concours, tirages et animations seront publiés ici.</p>
            </div>
          </div>
        ) : (
          <div key={day} className="border-b border-[#E8DDD6]">
            {rows.map((r, i) => (
              <div key={r.id} className="row-in grid grid-cols-[70px_1fr] items-center gap-4 border-t border-[#E8DDD6] py-[22px] lg:grid-cols-[110px_1fr_auto] lg:gap-6" style={{ animationDelay: `${i * 0.12}s` }}>
                <span className="font-serif text-[24px] text-red">{r.startTime}</span>
                <div>
                  <p className="m-0 text-[17px] font-bold">{r.title}</p>
                  {(r.description || r.place) && <p className="mb-0 mt-1 text-[14px] text-ink-2">{[r.description, r.place].filter(Boolean).join(" · ")}</p>}
                </div>
                <span className="col-start-2 text-[12px] font-bold uppercase tracking-[.1em] text-ink-2 lg:col-start-3">{PROGRAM_TYPES[r.type]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Soirée festive (information uniquement, aucune vente) ────────────────
export function SoireeInfo({ infoline }: { infoline: string[] }) {
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-ink px-6 py-12 text-white lg:rounded-[32px] lg:p-[76px]">
      <Image src="/images/soiree-bokeh.webp" alt="" aria-hidden fill sizes="100vw" className="object-cover opacity-35 mix-blend-screen" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(28,20,22,.96) 30%, rgba(28,20,22,.6) 100%)" }} />
      <div className="relative max-w-[640px]">
        <p className="m-0 text-[13px] font-extrabold uppercase tracking-[.2em] text-white/70">Vendredi 18 décembre 2026</p>
        <h2 className="m-0 font-normal">
          <span className="mt-[10px] block font-serif text-[64px] italic leading-[1.25] lg:text-[96px]">Soirée</span>
          <span className="h2 !mb-[18px] block !leading-[1.05]">festive de clôture</span>
        </h2>
        <p className="mb-0 mt-0 text-[17px] leading-[1.6] text-white/85">
          Le Marché de Noël se termine en fête au Site Saint-Jean. Pour toute information sur la soirée, contactez l&apos;infoline
          {infoline.length > 0 ? <> : <strong className="text-white">{infoline.join(" · ")}</strong></> : null}.
        </p>
      </div>
    </div>
  );
}

// ── FAQ (accordéon) ──────────────────────────────────────────────────────
export function Faq({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState(0);
  if (items.length === 0) return null;
  return (
    <section className="bg-frost">
      <div className="wrap grid max-w-[1200px] grid-cols-1 gap-10 py-[72px] lg:grid-cols-2 lg:gap-16 lg:py-[104px]">
        <div>
          <p className="mb-[10px] mt-0 text-[13px] font-extrabold uppercase tracking-[.2em] text-red">Questions fréquentes</p>
          <h2 className="h2 lg:!text-[46px]">Tout ce qu&apos;il faut savoir avant de venir.</h2>
        </div>
        <div className="flex flex-col gap-3">
          {items.map((f, i) => (
            <div key={f.id} className="rounded-[18px] border border-line bg-white">
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${f.id}`} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 border-0 bg-transparent px-[22px] py-5 text-left text-[16px] font-bold text-ink">
                {f.question}
                <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full bg-red-50 text-[18px] text-red" aria-hidden>{open === i ? "−" : "+"}</span>
              </button>
              {open === i && <p id={`faq-${f.id}`} className="reveal m-0 px-[22px] pb-5 text-[15px] leading-[1.6] text-ink-2">{f.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Affiche : bouton Partager ────────────────────────────────────────────
export function ShareButton({ url, title }: { url: string; title: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 2500);
          }
        } catch {
          /* partage annulé */
        }
      }}
      className="btn inline-flex h-14 items-center gap-[10px] rounded-full border-[1.5px] border-solid border-ink bg-transparent px-[26px] text-[15px] font-bold text-ink"
    >
      {done ? "Lien copié ✓" : "Partager"}
    </button>
  );
}
