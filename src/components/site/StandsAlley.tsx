"use client";

import { useRef, useState } from "react";
import type { PublicStand } from "@/lib/data";

const FALLBACK = "/images/exemple-produit-detoure.webp";

/** Un stand de l'allée. Avec `href`, toute la carte mène à la fiche du stand. */
export function Kiosk({ s, i, hidden, href }: { s: PublicStand; i: number; hidden?: boolean; href?: string }) {
  const body = (
    <>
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
      {href && <span className="kst-more" aria-hidden="true">Voir la fiche <span>→</span></span>}
    </>
  );
  return (
    <article className="stand glass kst" data-cat={s.category} hidden={hidden} style={{ ["--d" as string]: i }}>
      {href ? <a className="kst-link" href={href} aria-label={`${s.standName} : voir la fiche du stand`}>{body}</a> : body}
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
      <div className="stalls" ref={box}>
        {stands.map((s, i) => (
          <Kiosk key={s.id} s={s} i={i} href={`/stands/${s.id}`} hidden={cat !== "Tous" && s.category !== cat} />
        ))}
      </div>
    </>
  );
}
