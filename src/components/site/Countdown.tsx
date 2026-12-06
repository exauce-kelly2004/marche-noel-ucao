"use client";

import { useEffect, useState } from "react";

const p2 = (n: number) => String(n).padStart(2, "0");
const DAY = 864e5;

type Left = { d: string; h: string; m: string; s: string };

/**
 * Compte à rebours jusqu'à l'ouverture du Marché de Noël (16 décembre 2026),
 * affiché tout en haut de l'accueil, juste sous la barre de navigation.
 * Pendant les trois jours : « Le Marché de Noël est ouvert ! ». Après : un merci.
 */
export default function Countdown({ target }: { target: string }) {
  const start = Date.parse(target);
  const end = start + 3 * DAY;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now !== null && now >= end) {
    return (
      <div className="cd cd-done">
        <p className="cd-k">Merci d&apos;être venus au Marché de Noël de l&apos;UCAO-UUC&nbsp;!</p>
      </div>
    );
  }
  if (now !== null && now >= start) {
    return (
      <div className="cd cd-live">
        <p className="cd-k"><span className="cd-dot" aria-hidden="true" />Le Marché de Noël est ouvert&nbsp;!</p>
        <p className="cd-date">Jusqu&apos;au vendredi 18 décembre 2026 · Siège de l&apos;UCAO-UUC</p>
      </div>
    );
  }

  let left: Left = { d: "--", h: "--", m: "--", s: "--" };
  if (now !== null) {
    let r = Math.max(0, start - now);
    const d = Math.floor(r / DAY); r -= d * DAY;
    const h = Math.floor(r / 36e5); r -= h * 36e5;
    const m = Math.floor(r / 6e4); r -= m * 6e4;
    left = { d: p2(d), h: p2(h), m: p2(m), s: p2(Math.floor(r / 1e3)) };
  }
  const label = now === null ? "Compte à rebours avant l'ouverture du marché" : `Ouverture du marché dans ${+left.d} jours, ${+left.h} heures et ${+left.m} minutes`;

  return (
    <div className="cd" role="timer" aria-label={label}>
      <div className="cd-text">
        <p className="cd-k"><span className="cd-dot" aria-hidden="true" />Le Marché de Noël ouvre dans</p>
        <p className="cd-date">Mercredi 16 décembre 2026 · Siège de l&apos;UCAO-UUC</p>
      </div>
      <div className="cd-tiles" aria-hidden="true">
        {([["d", "jours"], ["h", "heures"], ["m", "min"], ["s", "sec"]] as const).map(([k, u], i) => (
          <div className="cd-t" key={k}>
            {i > 0 && <span className="cd-sep">:</span>}
            <b>{left[k]}</b>
            <span className="cd-u">{u}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
