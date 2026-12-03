export const CATEGORIES = [
  "Gastronomie",
  "Boissons",
  "Mode",
  "Beauté",
  "Artisanat",
  "High-tech",
  "Services",
  "Autre",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const DAYS = [
  { key: "2026-12-16", num: "16", weekday: "Mercredi", label: "Mercredi 16 décembre", sub: "Ouverture du marché" },
  { key: "2026-12-17", num: "17", weekday: "Jeudi", label: "Jeudi 17 décembre", sub: "Jeux et concours" },
  { key: "2026-12-18", num: "18", weekday: "Vendredi", label: "Vendredi 18 décembre", sub: "Dernier jour et soirée" },
] as const;
export type DayKey = (typeof DAYS)[number]["key"];

export const PROGRAM_TYPES = {
  jeu: "Jeu",
  concours: "Concours",
  tombola: "Tombola",
  animation: "Animation",
  karaoke: "Karaoké",
  soiree: "Soirée",
  autre: "Autre",
} as const;

export const VENUE = "Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou";

/** 10000 → « 10 000 » */
export function fcfa(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** « Prénom N. » — seule forme du nom de l'exposant affichée publiquement. */
export function publicName(firstName: string, lastName: string): string {
  const l = lastName.trim();
  return `${firstName.trim()}${l ? ` ${l[0].toUpperCase()}.` : ""}`;
}

export function siteUrl(): string {
  const u =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return u.replace(/\/$/, "");
}

/** Itinéraire vers le siège de l'UCAO-UUC (Site Saint-Jean, Cotonou). */
export const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=UCAO-UUC+Site+Saint-Jean+Cotonou";
