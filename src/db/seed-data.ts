import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

type AnyDb = PgDatabase<PgQueryResultHKT, typeof schema>;

/** Valeurs par défaut des réglages (cahier des charges §1 et prompt §3). */
export const DEFAULT_SETTINGS = {
  eventStart: "2026-12-16T00:00:00+01:00",
  programVisible: true,
  posterDownload: false,
  posterShare: false,
  infoline: ["+229 66 40 53 77", "01 53 34 67 47"],
  socials: {} as Record<string, string>,
};

/** FAQ validée de la maquette (Main.dc.html). */
const FAQ = [
  {
    question: "Quels produits peut-on retrouver au marché ?",
    answer:
      "La vitrine présente les produits des stands confirmés par l’organisation.",
  },
  {
    question: "Quels stands sont présentés sur le site ?",
    answer:
      "Les stands confirmés par l’organisation apparaissent dans la vitrine du site.",
  },
  {
    question: "Comment obtenir des informations sur la soirée du 18 ?",
    answer:
      "Contactez l’infoline indiquée en bas de page : l’organisation vous renseignera sur l’accès à la soirée de clôture.",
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
