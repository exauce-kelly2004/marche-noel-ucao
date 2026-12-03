import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

type AnyDb = PgDatabase<PgQueryResultHKT, typeof schema>;

/** Valeurs par défaut des réglages (cahier des charges §1 et prompt §3). */
export const DEFAULT_SETTINGS = {
  eventStart: "2026-12-16T00:00:00+01:00",
  programVisible: true,
  posterDownload: false,
  posterShare: false,
  /** La section Sponsors n'apparaît sur le site que si l'administrateur l'active (et publie au moins un sponsor). */
  sponsorsVisible: false,
  infoline: ["+229 66 40 53 77", "01 53 34 67 47"],
  /** Contacts affichés sur le site, dans cet ordre. */
  contacts: ["01 66 40 53 77", "01 96 16 06 65", "01 95 27 04 04"],
  /** Tarifs affichés à titre d'information (aucun paiement en ligne), en FCFA. */
  prices: { standInternal: 10000, standExternal: 15000, chillTicket: 1000 },
  socials: {} as Record<string, string>,
};

/** FAQ par défaut du site (validée le 03/12/2026). */
export const FAQ = [
  {
    question: "L'entrée au marché est-elle payante ?",
    answer: "Non. L'entrée au Marché de Noël de l'UCAO-UUC est libre et gratuite pendant les trois jours.",
  },
  {
    question: "Comment réserver un stand ?",
    answer:
      "Rapprochez-vous du Bureau Exécutif des Étudiants (BEE) de l'UCAO-UUC. Le stand interne coûte 10 000 FCFA et le stand externe 15 000 FCFA, pour les trois jours.",
  },
  {
    question: "Comment avoir son ticket pour le Christmas Chill ?",
    answer:
      "Le ticket coûte 1 000 FCFA. Il s'obtient auprès du BEE de l'UCAO-UUC. Pour toute question : 01 66 40 53 77, 01 96 16 06 65 ou 01 95 27 04 04.",
  },
  {
    question: "Peut-on payer ou réserver en ligne ?",
    answer: "Non. Ce site sert uniquement à vous informer : aucune vente, aucune réservation et aucun paiement ne se font en ligne.",
  },
];

/**
 * Seed idempotent : réglages par défaut + FAQ de la maquette.
 * Aucun faux stand, sponsor ou programme (tables vides → états vides).
 */
export async function seed(db: AnyDb) {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.insert(schema.settings).values({ key, value }).onConflictDoNothing();
  }
  const existing = await db.select({ id: schema.faqItems.id }).from(schema.faqItems).limit(1);
  if (existing.length === 0) {
    await db.insert(schema.faqItems).values(FAQ.map((f, i) => ({ ...f, sort: i, published: true })));
  }
}
