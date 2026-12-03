"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { DAYS, PROGRAM_TYPES, fcfa } from "@/lib/constants";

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
    <div role="timer" aria-label="Temps restant avant l'ouverture" className="grid grid-cols-4 gap-2 lg:gap-3">
      {parts.map(([label, v], i) => (
        <div key={label} className={`rounded-[18px] pb-3 pt-4 text-center ${i === 3 ? "bg-red" : "bg-frost"}`}>
          <div className={`font-serif text-[36px] font-semibold leading-none tabular-nums lg:text-[56px] ${i === 3 ? "text-white" : "text-red"}`}>{v}</div>
          <div className={`mt-[6px] text-[10px] font-bold uppercase tracking-[.08em] lg:text-[12px] ${i === 3 ? "text-white/85" : "text-ink-2"}`}>{label}</div>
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

// ── Tarifs ───────────────────────────────────────────────────────────────
export function PricingBlock({ internal, external, open }: { internal: number; external: number; open: boolean }) {
  const [ext, setExt] = useState(false);
  const tab = (on: boolean) => `h-[46px] rounded-full border-0 px-[22px] text-[15px] font-bold transition-colors ${on ? "bg-white text-ink" : "bg-transparent text-white"}`;
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[24px] bg-ink text-white lg:grid-cols-[6fr_5fr]">
      <div className="px-7 py-12 lg:px-16 lg:pb-14 lg:pt-16">
        <p className="kick !text-white/70">Devenez exposant</p>
        <h2 className="h2 !mb-[18px]">Un stand pour les trois jours.</h2>
        <p className="mb-9 mt-0 max-w-[440px] text-[16px] leading-[1.7] text-white/[.72]">Aucune restriction de produit. Une seule formule, un tarif selon votre profil.</p>
        <div role="radiogroup" aria-label="Votre profil" className="mb-9 inline-flex rounded-full border border-white/[.14] bg-white/[.08] p-[5px]">
          <button type="button" role="radio" aria-checked={!ext} onClick={() => setExt(false)} className={tab(!ext)}>Étudiant UCAO-UUC</button>
          <button type="button" role="radio" aria-checked={ext} onClick={() => setExt(true)} className={tab(ext)}>Externe</button>
        </div>
        <div className="mb-10 flex items-end gap-[14px]">
          <span key={String(ext)} className="price-in font-serif text-[72px] leading-[.9] tracking-[-0.02em] lg:text-[112px]">{fcfa(ext ? external : internal)}</span>
          <span className="pb-3 text-[18px] text-white/[.72]">FCFA<br />les 3 jours</span>
        </div>
        {open ? (
          <Link href={`/stands/reserver${ext ? "?profil=externe" : ""}`} className="btn btn-red inline-flex h-[60px] items-center gap-3 rounded-full px-[30px] text-[17px] font-bold">
            Réserver mon stand <span className="arr" aria-hidden>→</span>
          </Link>
        ) : (
          <p className="m-0 inline-flex h-[60px] items-center rounded-full border border-white/30 px-[30px] text-[15px] font-bold text-white/80">Réservations fermées pour le moment</p>
        )}
      </div>
      <div className="flex flex-col gap-7 bg-ink-3 px-7 py-12 lg:px-14 lg:py-16">
        <p className="m-0 text-[12px] font-bold uppercase tracking-[.18em] text-white/60">Inclus</p>
        {[
          ["Un emplacement pour 3 jours", "Du 16 au 18 décembre, au Site Saint-Jean"],
          ["Votre fiche sur le site", "Publiée automatiquement dès le paiement"],
          ["Votre affiche de présentation", "Créée à partir de vos informations"],
        ].map(([t, d]) => (
          <div key={t} className="flex gap-4">
            <span className="text-[18px] text-red" aria-hidden>✦</span>
            <span><strong className="block text-[16px]">{t}</strong><span className="text-[14px] text-white/65">{d}</span></span>
          </div>
        ))}
        <div className="mt-auto grid grid-cols-3 gap-3 border-t border-white/[.12] pt-7 text-[13px] text-white/75">
          {["Formulaire et photo du produit", "Paiement en ligne sécurisé", "Fiche publiée"].map((t, i) => (
            <span key={t}><strong className="block font-serif text-[26px] text-white">{i + 1}</strong>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── QR d'exemple (décoratif, maquette) ───────────────────────────────────
export function SampleQr({ size = 100 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" role="img" aria-label="QR code d'exemple" shapeRendering="crispEdges">
      <rect width="21" height="21" fill="#FFFFFF" />
      <path fill="#1C1416" d="M0 0h7v7H0zM1 1v5h5V1zM2 2h3v3H2zM14 0h7v7h-7zM15 1v5h5V1zM16 2h3v3h-3zM0 14h7v7H0zM1 15v5h5v-5zM2 16h3v3H2zM8 0h2v2H8zM11 1h2v3h-2zM9 3h1v3H9zM8 8h3v1H8zM12 8h2v2h-2zM15 8h3v1h-3zM19 8h2v3h-2zM8 10h1v3H8zM10 11h3v1h-3zM14 11h2v2h-2zM17 10h1v4h-1zM0 8h2v2H0zM3 9h3v1H3zM1 11h4v1H1zM5 12h2v1H5zM9 14h2v2H9zM12 14h1v3h-1zM14 15h3v1h-3zM18 15h3v2h-3zM8 17h3v1H8zM14 18h2v3h-2zM17 18h1v3h-1zM19 19h2v2h-2zM10 19h3v2h-3z" />
    </svg>
  );
}

// ── Soirée festive : ticket en direct ────────────────────────────────────
export function SoireeBlock({ price, max, open, sponsorName }: { price: number; max: number; open: boolean; sponsorName: string | null }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState(1);
  const href = `/billetterie?qte=${qty}${name.trim() ? `&nom=${encodeURIComponent(name.trim())}` : ""}`;
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-ink px-6 py-12 text-white lg:rounded-[32px] lg:p-[76px]">
      <Image src="/images/soiree-bokeh.webp" alt="" aria-hidden fill sizes="100vw" className="object-cover opacity-35 mix-blend-screen" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(28,20,22,.96) 30%, rgba(28,20,22,.6) 100%)" }} />
      <div className="relative grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="m-0 text-[13px] font-extrabold uppercase tracking-[.2em] text-white/70">Vendredi 18 décembre 2026</p>
          <h2 className="m-0 font-normal">
            <span className="mt-[10px] block font-serif text-[64px] italic leading-[1.25] lg:text-[96px]">Soirée</span>
            <span className="h2 !mb-[18px] block !leading-[1.05]">festive de clôture</span>
          </h2>
          <p className="mb-[26px] mt-0 max-w-[460px] text-[17px] leading-[1.6] text-white/85">Votre ticket porte votre nom et un QR code unique, scanné à l&apos;entrée. Essayez : tapez votre nom.</p>
          <label className="mb-4 block max-w-[420px]">
            <span className="mb-2 block text-[13px] font-bold text-white/85">Nom sur le ticket</span>
            <input type="text" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Votre nom et prénom" className="h-14 w-full rounded-[14px] border-[1.5px] border-white/35 bg-white/10 px-[18px] text-[17px] font-semibold text-white placeholder:text-white/50 focus:border-white focus:outline-none" />
          </label>
          <div className="flex flex-wrap items-center gap-[14px]">
            <div className="flex h-[60px] items-center rounded-full border border-white/30 bg-white/10">
              <button type="button" aria-label="Retirer un ticket" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-[60px] w-14 border-0 bg-transparent text-[24px] text-white">−</button>
              <span className="min-w-[34px] text-center font-serif text-[24px] font-semibold" aria-live="polite">{qty}</span>
              <button type="button" aria-label="Ajouter un ticket" onClick={() => setQty((q) => Math.min(max, q + 1))} className="h-[60px] w-14 border-0 bg-transparent text-[24px] text-white">+</button>
            </div>
            {open ? (
              <Link href={href} className="btn btn-red inline-flex h-[60px] items-center gap-[10px] rounded-full px-7 text-[17px] font-extrabold">
                Acheter · {fcfa(qty * price)} FCFA <span className="arr" aria-hidden>→</span>
              </Link>
            ) : (
              <span className="inline-flex h-[60px] items-center rounded-full border border-white/30 px-7 text-[15px] font-bold text-white/80">Billetterie fermée pour le moment</span>
            )}
          </div>
        </div>
        <div className="flex w-full max-w-[540px] -rotate-3 justify-self-center rounded-[24px] bg-white text-ink" style={{ boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)" }}>
          <div className="min-w-0 flex-1 border-r-2 border-dashed border-line p-5 lg:p-7">
            <div className="mb-[18px] flex items-center gap-[10px]">
              <Image src="/brand/logo-ucao-couleur.png" alt="Logo UCAO-UUC" width={90} height={68} className="h-[34px] w-auto" />
              <span className="text-[11px] font-extrabold uppercase tracking-[.16em] text-ink-2">Marché de Noël 2026</span>
            </div>
            <p className="m-0 font-script text-[42px] leading-[1.1] text-red lg:text-[50px]">Soirée festive</p>
            <div className="my-4 rounded-[12px] bg-frost px-[14px] py-3">
              <div className="text-[11px] font-extrabold uppercase tracking-[.12em] text-ink-2">Au nom de</div>
              <div className="mt-[2px] break-words font-serif text-[20px] font-semibold uppercase lg:text-[24px]">{name.trim() || "Votre nom ici"}</div>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-2">
              {[["Date", "18.12.2026", false], ["Lieu", "Site Saint-Jean", false], ["Admission", "1 personne", true]].map(([k, v, red]) => (
                <div key={String(k)}>
                  <div className="font-extrabold uppercase tracking-[.1em]">{k}</div>
                  <div className={`mt-[2px] text-[15px] font-extrabold ${red ? "text-red" : "text-ink"}`}>{v}</div>
                </div>
              ))}
            </div>
            {sponsorName && <p className="mb-0 mt-[14px] text-[11px] text-ink-2">Avec le soutien de {sponsorName}</p>}
          </div>
          <div className="flex w-[120px] flex-col items-center justify-center gap-[10px] px-3 py-[22px] lg:w-[156px] lg:px-[18px]">
            <SampleQr size={88} />
            <span className="text-[11px] font-extrabold tracking-[.08em] text-ink-2">MDN26-TK-0001</span>
            <span className="text-[10px] font-bold text-success">Valable 1 fois</span>
          </div>
        </div>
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
