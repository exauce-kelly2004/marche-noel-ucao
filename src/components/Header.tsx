"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/programme", label: "Programme" },
  { href: "/stands", label: "Les stands" },
  { href: "/billetterie", label: "Billetterie" },
  { href: "/infos", label: "Infos pratiques" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const active = (href: string) =>
    href === "/" ? pathname === "/" : href === "/stands" ? pathname === "/stands" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/[.94] backdrop-blur-[10px]">
      <div className="wrap flex max-w-[1392px] items-center justify-between gap-3 py-[14px] lg:gap-6">
        <Link href="/" className="flex items-center gap-3 text-ink hover:text-ink">
          <Image src="/brand/logo-ucao-couleur.png" alt="Logo UCAO-UUC" width={120} height={92} priority className="block h-[40px] w-auto lg:h-[46px]" />
          <span className="flex flex-col leading-[1.15]">
            <span className="font-serif text-[18px] font-semibold lg:text-[21px]">Marché de Noël</span>
            <span className="text-[11px] font-bold uppercase tracking-[.14em] text-ink-2 lg:text-[12px]">UCAO-UUC · 2026</span>
          </span>
        </Link>
        <nav aria-label="Navigation principale" className="hidden gap-8 min-[1180px]:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={`text-[15px] font-semibold hover:text-red ${active(n.href) ? "text-red" : "text-ink"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-[10px]">
          <Link href="/billetterie" className="btn btn-ink hidden h-12 items-center gap-2 rounded-full px-5 text-[15px] font-extrabold sm:inline-flex">
            Ticket
          </Link>
          <Link href="/stands/reserver" className="btn btn-red hidden h-12 items-center gap-[10px] rounded-full px-[22px] text-[15px] font-extrabold md:inline-flex">
            Réserver mon stand <span className="arr" aria-hidden>→</span>
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((o) => !o)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white text-ink min-[1180px]:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="border-t border-line bg-white px-5 pb-5 pt-2 min-[1180px]:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`block border-b border-line py-4 text-[17px] font-semibold ${active(n.href) ? "text-red" : "text-ink"}`}>
              {n.label}
            </Link>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/billetterie" className="btn-ink flex h-12 items-center justify-center rounded-full text-[15px] font-extrabold">Ticket</Link>
            <Link href="/stands/reserver" className="btn-red flex h-12 items-center justify-center rounded-full text-[15px] font-extrabold">Réserver</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
