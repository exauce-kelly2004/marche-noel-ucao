import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export type AdminSession = { admin?: boolean; at?: number };

export function sessionOptions(): SessionOptions {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) throw new Error("SESSION_SECRET manquant (32 caractères minimum).");
  return {
    password,
    cookieName: "mdn_admin",
    ttl: 60 * 60 * 12,
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
  };
}

export async function getSession() {
  return getIronSession<AdminSession>(await cookies(), sessionOptions());
}

const EPOCH_KEY = "sessionEpoch";

/** Date de la dernière déconnexion : toute session ouverte avant est révoquée. */
async function sessionEpoch(): Promise<number> {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, EPOCH_KEY)).limit(1);
  return typeof row?.value === "number" ? row.value : 0;
}

/**
 * Révoque toutes les sessions existantes (appelé à la déconnexion) : un cookie copié ou volé
 * cesse immédiatement de fonctionner, sans attendre son expiration.
 */
export async function revokeSessions(): Promise<number> {
  const db = await getDb();
  const value = Date.now();
  await db
    .insert(schema.settings)
    .values({ key: EPOCH_KEY, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  return value;
}

/** Si une adresse admin dédiée est configurée, aucune session n'est reconnue ailleurs. */
async function onAdminHost(): Promise<boolean> {
  const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase();
  if (!adminHost) return true;
  return ((await headers()).get("host") ?? "").toLowerCase().split(":")[0] === adminHost;
}

export async function isAdmin(): Promise<boolean> {
  try {
    if (!(await onAdminHost())) return false;
    const session = await getSession();
    if (session.admin !== true || typeof session.at !== "number") return false;
    return session.at > (await sessionEpoch());
  } catch {
    return false;
  }
}

/** À appeler en tête de chaque page et de chaque Server Action d'administration. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
