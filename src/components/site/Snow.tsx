"use client";

import { useEffect, useRef } from "react";

/**
 * Flocons dessinés en canvas sur trois profondeurs (fond fixe de tout le site).
 * Thème rouge : flocons surtout blancs ; thème blanc : surtout rouges. Aucun or.
 */
export default function Snow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const RED = [200, 16, 46], WHITE = [255, 255, 255];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    let seed = 5 * 7919 + 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    const cache = new Map<string, HTMLCanvasElement>();
    const sprite = (size: number, color: number[], alpha: number, blur: number, shadow: boolean) => {
      const key = [size, color.join(), alpha, blur, shadow].join("|");
      const hit = cache.get(key);
      if (hit) return hit;
      const pad = Math.ceil(blur * 3 + 6), s = size + pad * 2;
      const c = document.createElement("canvas");
      c.width = c.height = s;
      const g = c.getContext("2d")!;
      g.translate(s / 2, s / 2);
      if (blur) g.filter = `blur(${blur}px)`;
      if (shadow) { g.shadowColor = "rgba(28,20,22,.28)"; g.shadowBlur = 3; }
      g.strokeStyle = rgba(color, alpha);
      g.lineCap = "round";
      const r = size / 2;
      g.lineWidth = Math.max(0.9, size / 18);
      for (let k = 0; k < 6; k++) {
        g.save();
        g.rotate((k * Math.PI) / 3);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
        for (const [t, len] of [[0.38, 0.26], [0.62, 0.22], [0.82, 0.14]]) {
          g.beginPath();
          g.moveTo(0, -r * t); g.lineTo(-r * len, -r * (t + len * 0.9));
          g.moveTo(0, -r * t); g.lineTo(r * len, -r * (t + len * 0.9));
          g.stroke();
        }
        g.restore();
      }
      g.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; g.lineTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); }
      g.closePath(); g.stroke();
      cache.set(key, c);
      return c;
    };

    const canvas = document.createElement("canvas");
    canvas.className = "festive-canvas";
    canvas.setAttribute("aria-hidden", "true");
    el.prepend(canvas);
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1;
    type F = { x: number; y: number; size: number; depth: number; vy: number; vx: number; rot: number; vr: number; sprite: HTMLCanvasElement };
    let flakes: F[] = [];

    const makeScene = () => {
      const dark = (document.documentElement.dataset.theme || "rouge") === "rouge";
      const count = Math.round(Math.min(170, 60 + (W * H) / 11000));
      flakes = [];
      for (let i = 0; i < count; i++) {
        const depth = rand() < 0.4 ? 0 : rand() < 0.65 ? 1 : 2;
        const size = Math.round(depth === 0 ? 6 + rand() * 7 : depth === 1 ? 9 + rand() * 9 : 14 + rand() * 14);
        const red = dark ? rand() < 0.1 : rand() < 0.78;
        flakes.push({
          x: rand() * W, y: rand() * H, size, depth,
          vy: (0.05 + rand() * 0.12) * (depth + 1), vx: (rand() - 0.5) * 0.1,
          rot: rand() * 6.28, vr: (rand() - 0.5) * 0.004,
          sprite: sprite(size, red ? RED : WHITE, depth === 0 ? 0.35 : depth === 1 ? 0.6 : 0.85, depth === 0 ? 1.2 : 0, !dark && !red),
        });
      }
    };

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const s of flakes) {
        if (!reduce) {
          s.y += s.vy; s.x += s.vx + Math.sin(t * 0.0004 + s.size) * 0.08; s.rot += s.vr;
          if (s.y - s.size > H) { s.y = -s.size; s.x = Math.random() * W; }
          if (s.x < -60) s.x = W + 40; else if (s.x > W + 60) s.x = -40;
        }
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.drawImage(s.sprite, -s.sprite.width / 2, -s.sprite.height / 2);
        ctx.restore();
      }
    };

    const resize = () => {
      const r = el.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      makeScene();
      draw(performance.now());
    };

    let raf = 0;
    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const onTheme = () => { makeScene(); draw(performance.now()); };
    window.addEventListener("festive-theme", onTheme);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("festive-theme", onTheme);
      canvas.remove();
    };
  }, []);

  return <div ref={ref} className="snow" aria-hidden="true" />;
}
