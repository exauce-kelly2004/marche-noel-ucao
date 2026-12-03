"use client";

import { useEffect, useState } from "react";

const p2 = (n: number) => String(n).padStart(2, "0");

/** « Ouverture dans 12 j 04 h 30 min » jusqu'au 16 décembre 2026. */
export default function Countdown({ target }: { target: string }) {
  const [left, setLeft] = useState<[string, string, string] | null>(null);
  useEffect(() => {
    const end = Date.parse(target);
    const tick = () => {
      let d = Math.max(0, end - Date.now());
      const D = Math.floor(d / 864e5); d -= D * 864e5;
      const H = Math.floor(d / 36e5); d -= H * 36e5;
      setLeft([p2(D), p2(H), p2(Math.floor(d / 6e4))]);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  const [d, h, m] = left ?? ["--", "--", "--"];
  return (
    <b>
      {d} j {h} h {m} min
    </b>
  );
}
