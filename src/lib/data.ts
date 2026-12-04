import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { DEFAULT_SETTINGS } from "@/db/seed-data";

export type Settings = typeof DEFAULT_SETTINGS;

/** Réglages du site (interrupteurs, infoline…) fusionnés avec les valeurs par défaut. */
export const getSettings = cache(async (): Promise<Settings> => {
  const db = await getDb();
  const rows = await db.select().from(schema.settings);
  const out: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (!(r.key in out)) continue;
    const def = out[r.key];
    // Objets (tarifs…) : on complète les clés manquantes avec les valeurs par défaut.
    out[r.key] =
      def && typeof def === "object" && !Array.isArray(def) && r.value && typeof r.value === "object"
        ? { ...def, ...(r.value as object) }
        : r.value;
  }
  return out as Settings;
});

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
}

/** Champs d'un stand affichés sur le site (aucune donnée personnelle n'est stockée). */
export type PublicStand = {
  id: string;
  standName: string;
  productName: string;
  category: string;
  shortDescription: string;
  exhibitorName: string;
  photoUrl: string | null;
};

/** Fiche complète d'un stand (page de détail). */
export type StandDetails = PublicStand & { details: string; phones: string; posterUrl: string | null };

/**
 * Stands confirmés, ajoutés par l'administrateur. Le site public ne lit que les stands publiés.
 * Sans photo → visuel de la catégorie.
 */
export const getPublishedStands = cache(async (limit?: number): Promise<PublicStand[]> => {
  const db = await getDb();
  const s = schema.stands;
  const q = db.select().from(s).where(eq(s.published, true)).orderBy(asc(s.sort), desc(s.createdAt));
  const rows = limit ? await q.limit(limit) : await q;
  return rows.map((r) => ({
    id: r.id,
    standName: r.standName,
    productName: r.productName,
    category: r.category,
    shortDescription: r.shortDescription,
    exhibitorName: r.exhibitorName,
    photoUrl: r.photoUrl,
  }));
});

/** Un stand publié, pour sa page de détail (null s'il n'existe pas ou est masqué). */
export const getPublishedStand = cache(async (id: string): Promise<StandDetails | null> => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = await getDb();
  const s = schema.stands;
  const [r] = await db.select().from(s).where(and(eq(s.id, id), eq(s.published, true))).limit(1);
  if (!r) return null;
  return {
    id: r.id, standName: r.standName, productName: r.productName, category: r.category,
    shortDescription: r.shortDescription, exhibitorName: r.exhibitorName, photoUrl: r.photoUrl,
    details: r.details, phones: r.phones, posterUrl: r.posterUrl,
  };
});

export const countPublishedStands = cache(async (): Promise<number> => {
  const db = await getDb();
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.stands).where(eq(schema.stands.published, true));
  return r?.n ?? 0;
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

export const getFaq = cache(async () => {
  const db = await getDb();
  const f = schema.faqItems;
  return db.select().from(f).where(eq(f.published, true)).orderBy(asc(f.sort));
});

/** FAQ du site : celle du dashboard si elle existe, sinon les 4 questions validées (tarifs et contacts tirés des réglages). */
export async function getSiteFaq(): Promise<{ question: string; answer: string }[]> {
  const rows = await getFaq();
  if (rows.length) return rows.map((r) => ({ question: r.question, answer: r.answer }));
  const s = await getSettings();
  const f = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const tel = s.contacts.join(", ").replace(/, ([^,]*)$/, " ou $1");
  return [
    { question: "L'entrée au marché est-elle payante ?", answer: "Non. L'entrée au Marché de Noël de l'UCAO-UUC est libre et gratuite pendant les trois jours." },
    { question: "Comment réserver un stand ?", answer: `Rapprochez-vous du Bureau Exécutif des Étudiants (BEE) de l'UCAO-UUC. Le stand interne coûte ${f(s.prices.standInternal)} FCFA et le stand externe ${f(s.prices.standExternal)} FCFA, pour les trois jours.` },
    { question: "Comment avoir son ticket pour le Christmas Chill ?", answer: `Le ticket coûte ${f(s.prices.chillTicket)} FCFA. Il s'obtient auprès du BEE de l'UCAO-UUC. Pour toute question : ${tel}.` },
    { question: "Peut-on payer ou réserver en ligne ?", answer: "Non. Ce site sert uniquement à vous informer : aucune vente, aucune réservation et aucun paiement ne se font en ligne." },
  ];
}

/** Textes éditables depuis le dashboard, avec les textes validés (maquette v15) par défaut. */
export const CONTENT_DEFAULTS = {
  "hero.lead":
    "Trois jours de stands, de jeux et de fête au siège de l'UCAO-UUC, Site Saint-Jean, avant le Christmas Chill du 18 décembre.",
  "intro.title": "Toute l'UCAO-UUC se met à l'heure de Noël.",
  "intro.text":
    "Du 16 au 18 décembre 2026, l'Université Catholique de l'Afrique de l'Ouest, Unité Universitaire à Cotonou, ouvre son siège du Site Saint-Jean au Marché de Noël. Porté par l'ESMEA et organisé par le Bureau Exécutif des Étudiants, il réunit les stands de la communauté UCAO-UUC et d'exposants venus de l'extérieur, des jeux, des concours, puis le Christmas Chill pour finir en beauté.",
  "stands.lead":
    "Les exposants confirmés du Marché de Noël de l'UCAO-UUC : gourmandises, boissons, artisanat, mode, high-tech et bien plus.",
  "chill.text":
    "La soirée détente qui clôture le Marché de Noël de l'UCAO-UUC. On se pose, on partage un verre, on profite de l'ambiance de Noël entre amis, au Site Saint-Jean.",
  "sponsors.text": "Merci à nos partenaires : leur soutien fait vivre le Marché de Noël de l'UCAO-UUC.",
  "footer.tagline":
    "Un événement de l'Université Catholique de l'Afrique de l'Ouest, Unité Universitaire à Cotonou, porté par l'ESMEA et organisé par le Bureau Exécutif des Étudiants (BEE).",
} as const;
export type ContentKey = keyof typeof CONTENT_DEFAULTS;

export const getContent = cache(async (): Promise<Record<ContentKey, string>> => {
  const db = await getDb();
  const rows = await db.select().from(schema.contentBlocks);
  const out: Record<string, string> = { ...CONTENT_DEFAULTS };
  for (const r of rows) if (r.key in out && r.value.trim()) out[r.key] = r.value;
  return out as Record<ContentKey, string>;
});
