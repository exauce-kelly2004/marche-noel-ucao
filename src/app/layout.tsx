import type { Metadata, Viewport } from "next";
import { DM_Sans, Figtree, Great_Vibes, Playfair_Display, Unbounded } from "next/font/google";
import { siteUrl } from "@/lib/constants";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});
const dm = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-dm",
  display: "swap",
});
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-vibes", display: "swap" });
// Site public : Unbounded (titres) + Figtree (texte).
const unbounded = Unbounded({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-unbounded", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Marché de Noël UCAO-UUC 2026 — 16, 17 & 18 décembre, Cotonou",
    template: "%s — Marché de Noël UCAO-UUC",
  },
  description:
    "Le Marché de Noël de l'UCAO-UUC : trois jours de stands, de jeux et de fête au siège de l'UCAO-UUC, Site Saint-Jean, Cotonou, puis le Christmas Chill du 18 décembre.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Marché de Noël UCAO-UUC 2026",
    title: "Marché de Noël UCAO-UUC 2026",
    description: "Le Marché de Noël s'installe à l'UCAO-UUC : 16, 17 et 18 décembre 2026, Site Saint-Jean, Cotonou.",
  },
  icons: { icon: "/brand/logo-ucao-couleur.png" },
};

export const viewport: Viewport = { themeColor: "#C8102E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" data-theme="rouge" suppressHydrationWarning className={`${playfair.variable} ${dm.variable} ${vibes.variable} ${unbounded.variable} ${figtree.variable}`}>
      {/* suppressHydrationWarning : certaines extensions de navigateur ajoutent des attributs à <body>. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
