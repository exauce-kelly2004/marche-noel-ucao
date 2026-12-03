import "server-only";
import { inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";

const EMAIL_KEY = "adminEmail";
const HASH_KEY = "adminPasswordHash";

/** Hash initial fourni par ADMIN_PASSWORD_HASH (bcrypt brut ou encodé en base64). */
function envHash(): string | null {
  const raw = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!raw) return null;
  return raw.startsWith("$2") ? raw : Buffer.from(raw, "base64").toString("utf8");
}

export type AdminCredentials = { email: string | null; hash: string | null; passwordChanged: boolean };

/**
 * Identifiants de l'administrateur unique.
 * Au départ : variables d'environnement. Dès que l'administrateur les modifie dans le dashboard,
 * ce sont les valeurs enregistrées en base (hash bcrypt uniquement, jamais le mot de passe) qui font foi.
 * Ces clés ne sont jamais renvoyées par getSettings() : elles ne quittent pas le serveur.
 */
export async function getAdminCredentials(): Promise<AdminCredentials> {
  const db = await getDb();
  const rows = await db.select().from(schema.settings).where(inArray(schema.settings.key, [EMAIL_KEY, HASH_KEY]));
  const dbEmail = rows.find((r) => r.key === EMAIL_KEY)?.value;
  const dbHash = rows.find((r) => r.key === HASH_KEY)?.value;
  const custom = typeof dbHash === "string" && dbHash.startsWith("$2");
  return {
    email: (typeof dbEmail === "string" && dbEmail ? dbEmail : process.env.ADMIN_EMAIL?.trim() || "").toLowerCase() || null,
    hash: custom ? (dbHash as string) : envHash(),
    passwordChanged: custom,
  };
}

export async function saveAdminCredentials(email: string, hash: string) {
  const db = await getDb();
  for (const [key, value] of [[EMAIL_KEY, email], [HASH_KEY, hash]] as const) {
    await db
      .insert(schema.settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  }
}
