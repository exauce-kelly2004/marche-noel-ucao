/* Script `npm run db:seed` — à lancer après la migration sur Neon. */
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { seed } from "./seed-data";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquant (voir .env.example).");
  const db = drizzle(neon(url), { schema });
  await seed(db as never);
  console.log("Seed terminé : réglages par défaut + FAQ.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
