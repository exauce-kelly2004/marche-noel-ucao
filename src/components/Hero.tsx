"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** Diapos du hero — ordre figé : la photo du marché TOUJOURS en premier. */
const SLIDES = [
  { src: "/images/hero-marche.webp", pos: "70% 60%", caption: "01 / 03 · Le marché", pill: "On achète" },
  { src: "/images/hero-jeux.webp", pos: "80% 50%", caption: "02 / 03 · Jeux & tombola", pill: "On joue" },
  { src: "/images/hero-soiree.webp", pos: "75% 45%", caption: "03 / 03 · La soirée du 18", pill: "On fête" },
] as const;

const ICONS = [
  <svg key="a" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 7h12l-1 13H7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>,
  <svg key="b" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="9" cy="9" r="1.2" fill="currentColor" /><circle cx="15" cy="15" r="1.2" fill="currentColor" /><circle cx="15" cy="9" r="1.2" fill="currentColor" /><circle cx="9" cy="15" r="1.2" fill="currentColor" /></svg>,
  <svg key="c" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 2l2.4 6.6L21 9l-5.2 4.3L17.5 20 12 16.3 6.5 20l1.7-6.7L3 9l6.6-.4z" /></svg>,
];

const FLAKES = [
  [5, 4, 0.6, 12, -2], [16, 3, 0.5, 15, -7], [29, 5, 0.45, 13, -4], [44, 3, 0.6, 16, -10],
  [58, 4, 0.5, 12, -1], [71, 3, 0.6, 15, -12], [83, 5, 0.45, 13, -6], [94, 3, 0.6, 17, -3],
];
const SPARKLES = [[62, 30, 0], [74, 52, 0.7], [84, 38, 1.4], [68, 70, 2.1], [90, 64, 1]];

type Props = { kicker: string; subtitle: string; texts: [string, string, string]; ticketLabel: string };

export default function Hero({ kicker, subtitle, texts, ticketLabel }: Props) {
  const [slide, setSlide] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Rotation toutes les 8 s ; arrêtée dès que le visiteur choisit une pastille.
    timer.current = setInterval(() => setSlide((s) => (s + 1) % 3), 8000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const go = (i: number) => {
    if (timer.current) clearInterval(timer.current);
    setSlide(i);
  };

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-ink text-white lg:h-[740px] lg:rounded-[32px]">
      <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
        {/* Une seule image montée à la fois : fondu + zoom lent (Ken Burns) rejoués à chaque changement. */}
        <Image
          key={slide}
          className="kb object-cover"
          src={SLIDES[slide].src}
          alt=""
          fill
          priority={slide === 0}
          sizes="(max-width: 1440px) 100vw, 1440px"
          style={{ objectPosition: SLIDES[slide].pos }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, #C8102E 0%, rgba(200,16,46,.94) 26%, rgba(170,12,38,.62) 46%, rgba(94,6,20,.08) 72%, rgba(94,6,20,0) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(25,3,9,.55) 0%, rgba(25,3,9,0) 38%, rgba(25,3,9,0) 70%, rgba(25,3,9,.5) 100%)" }} />
        {SPARKLES.map(([l, t, d]) => (
          <span key={`${l}-${t}`} className="sparkle" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className="absolute bottom-[78px] right-8 z-[3] hidden items-center gap-[10px] rounded-full bg-[rgba(25,3,9,.45)] px-4 py-[10px] text-[13px] font-extrabold tracking-[.04em] backdrop-blur-[6px] lg:flex">
        <span className="h-2 w-2 rounded-full bg-white" />
        {SLIDES[slide].caption}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1]">
        {FLAKES.map(([l, s, o, dur, del]) => (
          <span key={l} className="flake" style={{ left: `${l}%`, width: s, height: s, opacity: o, animationDuration: `${dur}s`, animationDelay: `${del}s` }} />
        ))}
      </div>

      <div className="relative z-[2] grid h-full grid-cols-1 gap-4 px-[22px] pb-24 pt-14 lg:grid-cols-[5fr_7fr] lg:py-0 lg:pl-[88px] lg:pr-10">
        <div className="flex flex-col justify-center">
          <p className="a-rise mb-[18px] mt-0 text-[13px] font-extrabold uppercase tracking-[.2em] text-white/[.82]">{kicker}</p>
          <h1 className="mb-[22px] mt-0 font-normal">
            <span className="a-rise a-d1 block font-serif text-[40px] leading-[1.05] tracking-[-0.01em] lg:text-[60px]">Le Marché</span>
            <span className="a-script block pt-1 font-script text-[88px] leading-[1.3] lg:text-[128px]" style={{ textShadow: "0 10px 40px rgba(60,0,10,.35)" }}>
              de Noël
            </span>
          </h1>
          <p className="a-rise a-d2 mb-[18px] mt-0 max-w-[440px] text-[18px] leading-[1.55] text-white/[.92]">{subtitle}</p>
          <div className="a-rise a-d2 mb-[30px] flex flex-wrap gap-[10px]" role="tablist" aria-label="Les temps forts">
            {SLIDES.map((s, i) => (
              <button
                key={s.pill}
                type="button"
                role="tab"
                aria-selected={slide === i}
                onClick={() => go(i)}
                className={`pill inline-flex h-12 items-center gap-[10px] rounded-full border-[1.5px] border-white/55 pl-2 pr-[18px] text-[15px] font-extrabold ${slide === i ? "bg-white text-red" : "bg-transparent text-white"}`}
              >
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-black/[.12]">{ICONS[i]}</span>
                {s.pill}
              </button>
            ))}
          </div>
          <p className="a-rise a-d3 mb-[26px] mt-0 min-h-[78px] max-w-[440px] text-[16px] leading-[1.6] text-white/[.88] lg:min-h-[52px]" aria-live="polite">
            {texts[slide]}
          </p>
          <div className="a-rise a-d4 flex flex-wrap gap-[14px]">
            <Link href="/stands/reserver" className="btn halo inline-flex h-[62px] items-center gap-3 rounded-full bg-white px-[30px] text-[17px] font-extrabold text-red">
              Réserver mon stand <span className="arr" aria-hidden>→</span>
            </Link>
            <Link href="/billetterie" className="btn btn-ink inline-flex h-[62px] items-center gap-3 rounded-full px-7 text-[17px] font-extrabold" style={{ boxShadow: "0 18px 40px -14px rgba(60,0,10,.6)" }}>
              {ticketLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
