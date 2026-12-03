import "server-only";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/**
 * Accès base de données.
 * - Production : Neon (HTTP) via DATABASE_URL.
 * - Développement sans DATABASE_URL : PGlite (PostgreSQL embarqué, dossier .data/)
 *   avec application automatique des migrations + seed, pour une démo locale immédiate.
 */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const g = globalThis as unknown as { __mdnDb?: Promise<Db> };

async function create(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    return drizzle(neon(url), { schema }) as unknown as Db;
  }
  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL est requis en production (Neon).");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(path.join(process.cwd(), ".data"), { recursive: true });
  const client = new PGlite(path.join(process.cwd(), ".data", "pglite"));
  const db = drizzle(client, { schema }) as unknown as Db;
  await migrate(db as never, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  const { seed } = await import("./seed-data");
  await seed(db);
  return db;
}

export function getDb(): Promise<Db> {
  if (!g.__mdnDb) {
    g.__mdnDb = create().catch((e) => {
      g.__mdnDb = undefined;
      throw e;
    });
  }
  return g.__mdnDb;
}

export { schema };
