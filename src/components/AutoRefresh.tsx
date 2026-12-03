"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Relit le statut côté serveur toutes les 5 s pendant 1 minute (paiement en attente). */
export default function AutoRefresh({ everyMs = 5000, times = 12 }: { everyMs?: number; times?: number }) {
  const router = useRouter();
  const [left, setLeft] = useState(times);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => {
      router.refresh();
      setLeft((n) => n - 1);
    }, everyMs);
    return () => clearTimeout(t);
  }, [left, everyMs, router]);
  return (
    <p className="m-0 text-[13px] text-ink-2" aria-live="polite">
      {left > 0 ? "Vérification automatique en cours…" : "Vérification automatique terminée. Actualisez la page pour revérifier."}
    </p>
  );
}
