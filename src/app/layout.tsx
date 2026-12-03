import type { Metadata, Viewport } from "next";
import { DM_Sans, Great_Vibes, Playfair_Display } from "next/font/google";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Marché de Noël UCAO-UUC 2026 — 16, 17 & 18 décembre, Cotonou",
    template: "%s — Marché de Noël UCAO-UUC",
  },
  description:
    "Trois jours de marché, de jeux et de fête au Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou. Réservez votre stand ou votre ticket pour la soirée festive du 18 décembre.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Marché de Noël UCAO-UUC 2026",
    title: "Marché de Noël UCAO-UUC 2026",
    description: "Venez partager la magie de Noël et la joie des fêtes avec nous. 16, 17 et 18 décembre 2026, Cotonou.",
  },
  icons: { icon: "/brand/logo-ucao-couleur.png" },
};

export const viewport: Viewport = { themeColor: "#C8102E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${playfair.variable} ${dm.variable} ${vibes.variable}`}>
      {/* suppressHydrationWarning : certaines extensions de navigateur ajoutent des attributs à <body>. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
