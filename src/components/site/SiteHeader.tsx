"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/#stands", label: "Les stands" },
  { href: "/#christmas-chill", label: "Christmas Chill" },
  { href: "/#venir", label: "Infos pratiques" },
];

type Theme = "rouge" | "blanc";

function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = t === "rouge" ? "#C8102E" : "#FFFFFF";
}

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("rouge");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "blanc" ? "blanc" : "rouge");
  }, []);

  const setMenu = useCallback((v: boolean) => {
    setOpen(v);
    document.documentElement.classList.toggle("menu-open", v);
    document.body.style.overflow = v ? "hidden" : "";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [setMenu]);

  useEffect(() => setMenu(false), [path, setMenu]);

  const toggleTheme = () => {
    const next: Theme = theme === "rouge" ? "blanc" : "rouge";
    const root = document.documentElement;
    root.classList.add("switching");
    setTimeout(() => {
      applyTheme(next);
      setTheme(next);
      dispatchEvent(new Event("festive-theme"));
      try { localStorage.setItem("mdn-theme", next); } catch {}
      setTimeout(() => root.classList.remove("switching"), 120);
    }, 380);
  };

  const other = theme === "rouge" ? "blanc" : "rouge";
  const links = LINKS.map((l) => (
    <a key={l.href} href={l.href} aria-current={l.href === "/" && path === "/" ? "page" : undefined} onClick={() => setMenu(false)}>
      {l.label}
    </a>
  ));

  return (
    <>
      <header>
        <div className="bar glass">
          <a className="brand" href="/">
            <img src="/brand/logo-ucao-couleur.png" alt="UCAO-UUC" width={40} height={40} />
            <span>
              Marché de Noël <small>UCAO-UUC</small>
            </span>
          </a>
          <nav className="desk" aria-label="Navigation principale">{links}</nav>
          <button className="theme" type="button" onClick={toggleTheme} aria-label={`Passer le site en ${other}`}>
            <i aria-hidden="true" />
            <span className="lbl">{other === "blanc" ? "Version blanche" : "Version rouge"}</span>
          </button>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="sheet"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenu(!open)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path className="l1" d="M4 8h16" />
              <path className="l2" d="M4 16h16" />
            </svg>
          </button>
        </div>
      </header>
      <nav className="sheet" id="sheet" aria-label="Menu">
        {links}
      </nav>
    </>
  );
}
