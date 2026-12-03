"use client";

import { useRef, useState } from "react";
import type { PublicStand } from "@/lib/data";

const FALLBACK = "/images/exemple-produit-detoure.webp";

/** Guirlande : 33 ampoules posées le long de la courbe. */
const BULBS = Array.from({ length: 33 }, (_, k) => {
  const x = k / 32, t = (x * 4) % 1, y = 6 + 50 * (2 * t * (1 - t));
  return { left: `${(x * 100).toFixed(2)}%`, top: `${((y / 60) * 100).toFixed(1)}%`, k };
});

export function Garland() {
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path pathLength={1} d="M0 6 Q150 56 300 6 Q450 56 600 6 Q750 56 900 6 Q1050 56 1200 6" />
      </svg>
      {BULBS.map((b) => (
        <i key={b.k} style={{ left: b.left, top: b.top, ["--k" as string]: b.k }} />
      ))}
    </div>
  );
}

export function Kiosk({ s, i, hidden }: { s: PublicStand; i: number; hidden?: boolean }) {
  return (
    <article className="stand glass kst" data-cat={s.category} hidden={hidden} style={{ ["--d" as string]: i }}>
      <div className="kiosk">
        <div className="front">
          <b>{s.standName}</b>
        </div>
        <span className="pole" style={{ left: "20%" }} />
        <span className="pole" style={{ right: "20%" }} />
        <div className="counter" />
        <div className="face">
          <img src={s.photoUrl || FALLBACK} alt={s.productName} loading="lazy" decoding="async" />
        </div>
      </div>
      <p className="cat">{s.category}</p>
      <h3>{s.standName}</h3>
      <p className="prod">{s.productName}</p>
    </article>
  );
}

/** Allée des stands avec filtres par catégorie (seules les catégories présentes sont proposées). */
export default function StandsGrid({ stands }: { stands: PublicStand[] }) {
  const cats = ["Tous", ...Array.from(new Set(stands.map((s) => s.category)))];
  const [cat, setCat] = useState("Tous");
  const box = useRef<HTMLDivElement>(null);

  const pick = (c: string) => {
    setCat(c);
    requestAnimationFrame(() => {
      let n = 0;
      box.current?.querySelectorAll<HTMLElement>(".kst").forEach((el) => {
        if (el.hidden) return;
        el.style.setProperty("--d", String(n++));
        el.classList.remove("in");
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
      });
    });
  };

  return (
    <>
      {cats.length > 2 && (
        <div className="chips" role="group" aria-label="Filtrer par catégorie">
          {cats.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={c === cat} onClick={() => pick(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <Garland />
      <div className="stalls" ref={box}>
        {stands.map((s, i) => (
          <Kiosk key={s.id} s={s} i={i} hidden={cat !== "Tous" && s.category !== cat} />
        ))}
      </div>
    </>
  );
}
