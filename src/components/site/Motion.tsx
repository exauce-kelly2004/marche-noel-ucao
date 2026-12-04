"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Éléments qui apparaissent au défilement (et rejouent leur entrée quand on remonte). */
const RV = [
  ".ecole .kicker", ".ecole .lead", ".ecole .days li", ".siege",
  ".stands > .wrap .alley > .kicker", ".stands .lead", ".chips", ".sec-link",
  ".sd-media", ".sd-info > *", ".sd-poster",
  ".rs", ".rs-head .kicker", ".rs-steps li", ".pt-wrap", ".rs-note",
  ".cc-band", ".cc-kick", ".cc-lead", ".tk-wrap",
  ".venir .addr", ".venir .facts", ".venir .idea", ".faq details",
  "footer .f-top > *", "footer .f-bottom",
  ".sponsors .kicker", ".sp-main", ".sp-grid li",
  ".page-head .kicker", ".page-head .lead",
];

function countUp(el: HTMLElement) {
  const to = Number(el.dataset.count), t0 = performance.now(), dur = 1400, unit = to >= 1000 ? 100 : 1;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur);
    const v = Math.round((to * (1 - Math.pow(1 - p, 3))) / unit) * unit;
    el.textContent = to >= 1000 ? v.toLocaleString("fr-FR").replace(/\s/g, " ") : String(v);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Animations du site : apparitions, compteurs, parallaxe, cartes du hero, rubans, barre de progression. */
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const docEl = document.documentElement;

    document.querySelectorAll<HTMLElement>(RV.join(",")).forEach((el) => {
      el.classList.add("rv");
      const sib = [...(el.parentElement?.children ?? [])].filter((c) => c.classList.contains("rv"));
      if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", String(sib.indexOf(el)));
    });

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) {
            if (!el.classList.contains("in")) {
              el.classList.add("in");
              el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
            }
          } else if (e.boundingClientRect.top > 0) el.classList.remove("in");
        }),
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
    );
    const watch = () =>
      document.querySelectorAll<HTMLElement>(".rv, [data-split], .kst").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));
    watch();
    // Filtres des stands : les cartes réaffichées rejouent leur entrée
    addEventListener("stands-filter", watch);

    if (reduce) return () => { io.disconnect(); removeEventListener("stands-filter", watch); };

    const pars = [...document.querySelectorAll<HTMLElement>("[data-par]")];
    const snaps = [...document.querySelectorAll<HTMLElement>(".snap")];
    const ribbons = [...document.querySelectorAll<HTMLElement>(".ribbon")].map((el) => ({
      track: el.firstElementChild as HTMLElement, dir: Number(el.dataset.dir), x: 0,
    }));
    const hero = document.querySelector<HTMLElement>(".hero");
    const cc = document.querySelector<HTMLElement>(".cc-media");
    let lastY = scrollY, vel = 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0;

    const onMove = (e: MouseEvent) => {
      if (!hero) return;
      const r = hero.getBoundingClientRect();
      tmx = ((e.clientX - r.left) / r.width) * 2 - 1;
      tmy = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    const onLeave = () => { tmx = 0; tmy = 0; };
    const hover = matchMedia("(hover: hover)").matches;
    if (hero && hover) { hero.addEventListener("mousemove", onMove); hero.addEventListener("mouseleave", onLeave); }

    const frame = (t: number) => {
      const y = scrollY;
      vel = vel * 0.88 + (y - lastY) * 0.12;
      lastY = y;
      docEl.style.setProperty("--sy", y.toFixed(1));
      docEl.style.setProperty("--prog", Math.min(1, y / Math.max(1, docEl.scrollHeight - innerHeight)).toFixed(4));
      mx += (tmx - mx) * 0.07;
      my += (tmy - my) * 0.07;
      snaps.forEach((sn, i) => {
        const k = [0.06, 0.16, 0.11][i] ?? 0.1, d = [14, 26, 20][i] ?? 18, f = Math.sin((t / 1000) * 0.9 + i * 2.1) * 6;
        sn.style.setProperty("--tx", (mx * d).toFixed(2) + "px");
        sn.style.setProperty("--ty", (-y * k + my * d + f).toFixed(2) + "px");
      });
      for (const el of pars) {
        const r = (el.parentElement ?? el).getBoundingClientRect();
        if (r.bottom < -300 || r.top > innerHeight + 300) continue;
        el.style.setProperty("--p", ((r.top + r.height / 2 - innerHeight / 2) * Number(el.dataset.par)).toFixed(1) + "px");
      }
      if (cc) {
        const r = (cc.parentElement ?? cc).getBoundingClientRect();
        cc.style.setProperty("--py", ((r.top + r.height / 2 - innerHeight / 2) * -0.08).toFixed(1) + "px");
      }
      for (const rb of ribbons) {
        const half = rb.track.scrollWidth / 2;
        rb.x -= rb.dir * (0.7 + Math.min(9, Math.abs(vel) * 0.35));
        if (rb.x < -half) rb.x += half;
        if (rb.x > 0) rb.x -= half;
        rb.track.style.transform = `translate3d(${rb.x.toFixed(1)}px,0,0)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("stands-filter", watch);
      if (hero && hover) { hero.removeEventListener("mousemove", onMove); hero.removeEventListener("mouseleave", onLeave); }
    };
  }, [path]);

  return null;
}
