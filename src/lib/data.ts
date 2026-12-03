import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { DEFAULT_SETTINGS } from "@/db/seed-data";

export type Settings = typeof DEFAULT_SETTINGS;

/** Réglages du site (prix, interrupteurs…) fusionnés avec les valeurs par défaut. */
export const getSettings = cache(async (): Promise<Settings> => {
  const db = await getDb();
  const rows = await db.select().from(schema.settings);
  const out: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in out) out[r.key] = r.value;
  return out as Settings;
});

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
}

/** Champs publics d'un stand : jamais de téléphone, d'e-mail ni de nom complet. */
export type PublicStand = {
  id: string;
  standName: string;
  productName: string;
  category: string;
  shortDescription: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
};

/**
 * RÈGLE STRICTE : seules les réservations `paid` sont lues par le site public.
 * Photo : version détourée (ou originale) sauf si refusée par l'admin → visuel de catégorie (null).
 */
export const getPaidStands = cache(async (limit?: number): Promise<PublicStand[]> => {
  const db = await getDb();
  const s = schema.standBookings;
  const q = db
    .select()
    .from(s)
    .where(eq(s.status, "paid"))
    .orderBy(desc(s.publishedAt));
  const rows = limit ? await q.limit(limit) : await q;
  return rows.map((r) => ({
    id: r.id,
    standName: r.standName,
    productName: r.productName,
    category: r.category,
    shortDescription: r.shortDescription,
    firstName: r.firstName,
    lastName: r.lastName,
    photoUrl: r.photoStatus === "rejected" ? null : (r.photoCutoutUrl ?? r.photoOriginalUrl),
  }));
});

export const countPaidStands = cache(async (): Promise<number> => {
  const db = await getDb();
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(schema.standBookings)
    .where(eq(schema.standBookings.status, "paid"));
  return r?.n ?? 0;
});

export const getProgram = cache(async () => {
  const s = await getSettings();
  if (!s.programVisible) return [];
  const db = await getDb();
  const p = schema.programItems;
  return db.select().from(p).where(eq(p.published, true)).orderBy(asc(p.day), asc(p.sort), asc(p.startTime));
});

export const getSponsors = cache(async () => {
  const db = await getDb();
  const sp = schema.sponsors;
  const rows = await db.select().from(sp).where(eq(sp.published, true)).orderBy(asc(sp.sort), asc(sp.name));
  return {
    main: rows.find((r) => r.tier === "main") ?? null,
    officials: rows.filter((r) => r.tier === "official"),
  };
});

export const getPoster = cache(async () => {
  const db = await getDb();
  const [p] = await db
    .select()
    .from(schema.eventPoster)
    .where(and(eq(schema.eventPoster.published, true)))
    .orderBy(desc(schema.eventPoster.updatedAt))
    .limit(1);
  return p ?? null;
});

export const getFaq = cache(async () => {
  const db = await getDb();
  const f = schema.faqItems;
  return db.select().from(f).where(eq(f.published, true)).orderBy(asc(f.sort));
});

/** Textes éditables depuis le dashboard, avec les textes validés de la maquette par défaut. */
export const CONTENT_DEFAULTS = {
  "hero.kicker": "UCAO-UUC · 16, 17 & 18 décembre 2026",
  "hero.subtitle": "Trois jours de marché, de jeux et de fête à l'université.",
  "hero.slide1": "Le marché : des stands où tout se vend, des gourmandises aux gadgets. Étudiants comme exposants externes.",
  "hero.slide2": "Jeux, concours et tirages de la tombola : chaque journée du marché réserve ses surprises et ses lots.",
  "hero.slide3": "Vendredi 18 décembre, le marché se termine en fête. Ticket nominatif à {prix} FCFA.",
  "intro.title": "Le Marché de Noël s'installe à l'UCAO-UUC.",
  "intro.text":
    "Du 16 au 18 décembre, le siège de l'UCAO-UUC au Site Saint-Jean accueille le marché, les jeux et la grande soirée de clôture.",
  "sponsors.text": "Merci à nos sponsors : leur soutien finance chaque stand, chaque jeu et la soirée du 18.",
  "footer.tagline": "Venez partager la magie de Noël et la joie des fêtes avec nous.",
} as const;
export type ContentKey = keyof typeof CONTENT_DEFAULTS;

export const getContent = cache(async (): Promise<Record<ContentKey, string>> => {
  const db = await getDb();
  const rows = await db.select().from(schema.contentBlocks);
  const out: Record<string, string> = { ...CONTENT_DEFAULTS };
  for (const r of rows) if (r.key in out && r.value.trim()) out[r.key] = r.value;
  return out as Record<ContentKey, string>;
});
