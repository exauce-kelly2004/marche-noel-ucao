"use client";

import { useEffect, useState } from "react";
import { Flake } from "./icons";

const p2 = (n: number) => String(n).padStart(2, "0");
const DAY = 864e5;

type Left = { d: string; h: string; m: string; s: string };

/**
 * Compte à rebours jusqu'à l'ouverture du Marché de Noël (16 décembre 2026),
 * en banderole fine tout en haut de l'accueil, juste sous la barre de navigation.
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
      <div className="cdb">
        <p className="cdb-in">Merci d&apos;être venus au Marché de Noël de l&apos;UCAO-UUC&nbsp;!</p>
      </div>
    );
  }
  if (now !== null && now >= start) {
    return (
      <div className="cdb">
        <p className="cdb-in"><Flake />Le Marché de Noël est ouvert&nbsp;!<span className="cdb-date">Jusqu&apos;au vendredi 18 décembre</span></p>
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
    <div className="cdb" role="timer" aria-label={label}>
      <p className="cdb-in" aria-hidden="true">
        <Flake />
        <span className="cdb-k">Le Marché de Noël ouvre dans</span>
        <span className="cdb-k-short">Ouverture dans</span>
        <span className="cdb-time">
          <b>{left.d}</b><i>j</i> <b>{left.h}</b><i>h</i> <b>{left.m}</b><i>min</i> <b>{left.s}</b><i>s</i>
        </span>
        <span className="cdb-date">Mercredi 16 décembre 2026</span>
        <Flake />
      </p>
    </div>
  );
}
