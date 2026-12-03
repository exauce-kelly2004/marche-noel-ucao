"use server";

import bcrypt from "bcryptjs";
import { and, eq, gt, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { CATEGORIES, DAYS, PROGRAM_TYPES } from "@/lib/constants";
import { CONTENT_DEFAULTS, getSettings, setSetting } from "@/lib/data";
import { getAdminCredentials, saveAdminCredentials } from "@/lib/admin-auth";
import { getSession, requireAdmin, revokeSessions } from "@/lib/session";
import { audit, clientKey, rateLimit } from "@/lib/server-utils";

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const int = (fd: FormData, k: string) => Math.max(0, Math.round(Number(String(fd.get(k) ?? "0").replace(/\s/g, "")) || 0));
const on = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
/** Après chaque modification : tout le site relit la base. */
const refresh = () => revalidatePath("/", "layout");
/** Uniquement nos fichiers envoyés ou une URL https. */
const cleanUrl = (u: string) => (u === "" || u.startsWith("/uploads/") || /^https:\/\//.test(u) ? u : "");

// ── Connexion (administrateur unique, identifiants en variables d'environnement) ──
/**
 * Anti-force brute enregistré en base (donc valable sur toutes les instances serveur) :
 * 8 échecs par adresse ou 40 échecs au total sur 15 minutes → connexion bloquée.
 */
async function loginLocked(ip: string): Promise<boolean> {
  const db = await getDb();
  const l = schema.auditLogs;
  const since = new Date(Date.now() - 15 * 60_000);
  const [r] = await db
    .select({ total: sql<number>`count(*)::int`, mine: sql<number>`(count(*) filter (where ${l.entityId} = ${ip}))::int` })
    .from(l)
    .where(and(eq(l.action, "login-failed"), gt(l.createdAt, since)));
  return (r?.mine ?? 0) >= 8 || (r?.total ?? 0) >= 40;
}

export async function login(_prev: { error: string } | null, fd: FormData): Promise<{ error: string }> {
  const ip = await clientKey();
  if (!(await rateLimit("login", 8, 10 * 60_000)) || (await loginLocked(ip))) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const { hash, email: adminEmail } = await getAdminCredentials();
  if (!hash || !adminEmail) return { error: "Compte administrateur non configuré (ADMIN_EMAIL / ADMIN_PASSWORD_HASH)." };
  const okPwd = await bcrypt.compare(password, hash);
  if (!okPwd || email !== adminEmail) {
    await audit("login-failed", "admin", ip);
    return { error: "Identifiants incorrects." };
  }
  const session = await getSession();
  session.admin = true;
  session.at = Date.now();
  await session.save();
  await audit("login", "admin");
  redirect("/admin");
}

export type CredentialsState = { error?: string; ok?: boolean } | null;

/**
 * L'administrateur change lui-même son e-mail de connexion et son mot de passe.
 * Exige le mot de passe actuel ; toutes les sessions existantes sont révoquées,
 * puis une session neuve est ouverte pour l'appareil en cours.
 */
export async function changeCredentials(_prev: CredentialsState, fd: FormData): Promise<CredentialsState> {
  await requireAdmin();
  if (!(await rateLimit("credentials", 6, 10 * 60_000))) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const email = str(fd, "email", 200).toLowerCase();
  const creds = await getAdminCredentials();
  if (!creds.hash || !(await bcrypt.compare(current, creds.hash))) {
    await audit("credentials-refused", "admin");
    return { error: "Mot de passe actuel incorrect." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "E-mail de connexion invalide." };
  if (next.length < 12) return { error: "Le nouveau mot de passe doit contenir au moins 12 caractères." };
  if (next.length > 200) return { error: "Mot de passe trop long." };
  if (next !== confirm) return { error: "Les deux saisies du nouveau mot de passe ne correspondent pas." };
  if (next === current) return { error: "Le nouveau mot de passe doit être différent de l'actuel." };
  if (!/[a-zA-Z]/.test(next) || !/\d/.test(next)) return { error: "Mélangez au moins des lettres et des chiffres." };
  await saveAdminCredentials(email, await bcrypt.hash(next, 12));
  const epoch = await revokeSessions();
  const session = await getSession();
  session.admin = true;
  session.at = epoch + 1;
  await session.save();
  await audit("credentials-changed", "admin");
  return { ok: true };
}

export async function logout() {
  const session = await getSession();
  // Seul l'administrateur connecté peut révoquer les sessions (sinon n'importe qui pourrait le déconnecter).
  if (session.admin === true) await revokeSessions();
  session.destroy();
  redirect("/admin/login");
}

// ── Réglages ─────────────────────────────────────────────────────────────
const TOGGLES = ["sponsorsVisible", "posterDownload", "posterShare"] as const;

export async function toggleSetting(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as (typeof TOGGLES)[number];
  if (!TOGGLES.includes(key)) return;
  const value = !(await getSettings())[key];
  await setSetting(key, value);
  await audit("toggle", "settings", key, { value });
  refresh();
}

export async function saveSettings(fd: FormData) {
  await requireAdmin();
  const contacts = str(fd, "contacts").split(/[\n,;]+/).map((s) => s.trim().slice(0, 30)).filter(Boolean).slice(0, 5);
  const price = (k: string) => {
    const n = Number(str(fd, k, 12).replace(/\D/g, ""));
    return Number.isFinite(n) && n > 0 && n <= 10_000_000 ? n : null;
  };
  const current = (await getSettings()).prices;
  const prices = {
    standInternal: price("standInternal") ?? current.standInternal,
    standExternal: price("standExternal") ?? current.standExternal,
    chillTicket: price("chillTicket") ?? current.chillTicket,
  };
  const socials: Record<string, string> = {};
  for (const k of ["facebook", "instagram", "tiktok", "whatsapp"]) {
    const v = cleanUrl(str(fd, k, 300));
    if (v.startsWith("https://")) socials[k] = v;
  }
  const start = str(fd, "eventStart", 40);
  if (contacts.length) await setSetting("contacts", contacts);
  await setSetting("prices", prices);
  await setSetting("socials", socials);
  if (!Number.isNaN(Date.parse(start))) await setSetting("eventStart", start);
  await audit("update", "settings", "general", { contacts, prices, socials, start });
  refresh();
}

// ── Stands confirmés (ajoutés par l'administrateur) ─────────────────────
export type StandFormState = { error?: string; ok?: boolean } | null;

function readStand(fd: FormData) {
  const category = str(fd, "category") as (typeof CATEGORIES)[number];
  return {
    standName: str(fd, "standName", 22),
    productName: str(fd, "productName", 30),
    category: CATEGORIES.includes(category) ? category : ("Autre" as const),
    shortDescription: str(fd, "shortDescription", 160),
    exhibitorName: str(fd, "exhibitorName", 40),
    photoUrl: cleanUrl(str(fd, "photoUrl", 500)) || null,
    sort: Math.min(9999, int(fd, "sort")),
    published: on(fd, "published"),
  };
}

/** Ajoute (sans id) ou modifie (avec id) un stand confirmé. */
export async function saveStand(_prev: StandFormState, fd: FormData): Promise<StandFormState> {
  await requireAdmin();
  const id = str(fd, "id", 36);
  const values = readStand(fd);
  if (values.standName.length < 2) return { error: "Le nom du stand doit contenir au moins 2 caractères." };
  if (values.productName.length < 2) return { error: "Le nom du produit doit contenir au moins 2 caractères." };
  const db = await getDb();
  if (id) {
    if (!/^[0-9a-f-]{36}$/.test(id)) return { error: "Stand introuvable." };
    await db.update(schema.stands).set({ ...values, updatedAt: new Date() }).where(eq(schema.stands.id, id));
    await audit("update", "stand", id, values);
    refresh();
    return { ok: true };
  }
  const [created] = await db.insert(schema.stands).values(values).returning({ id: schema.stands.id });
  await audit("create", "stand", created.id, values);
  refresh();
  redirect(`/admin/stands/${created.id}?ajoute=1`);
}

export async function toggleStandPublished(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id", 36);
  const db = await getDb();
  const [row] = await db.select({ published: schema.stands.published }).from(schema.stands).where(eq(schema.stands.id, id)).limit(1);
  if (!row) return;
  await db.update(schema.stands).set({ published: !row.published, updatedAt: new Date() }).where(eq(schema.stands.id, id));
  await audit(row.published ? "unpublish" : "publish", "stand", id);
  refresh();
}

export async function deleteStand(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id", 36);
  const db = await getDb();
  await db.delete(schema.stands).where(eq(schema.stands.id, id));
  await audit("delete", "stand", id);
  refresh();
  redirect("/admin/stands");
}

// ── Programme ────────────────────────────────────────────────────────────
export async function saveProgramItem(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const day = str(fd, "day") as (typeof DAYS)[number]["key"];
  const type = str(fd, "type") as keyof typeof PROGRAM_TYPES;
  const values = {
    day,
    type: type in PROGRAM_TYPES ? type : ("autre" as const),
    startTime: str(fd, "startTime", 5),
    endTime: str(fd, "endTime", 5) || null,
    title: str(fd, "title", 120),
    description: str(fd, "description", 300),
    place: str(fd, "place", 120),
    sort: int(fd, "sort"),
    published: on(fd, "published"),
  };
  if (!DAYS.some((d) => d.key === day) || !values.title || !/^\d{2}:\d{2}$/.test(values.startTime)) return;
  const db = await getDb();
  if (id) await db.update(schema.programItems).set(values).where(eq(schema.programItems.id, id));
  else await db.insert(schema.programItems).values(values);
  await audit(id ? "update" : "create", "program_item", id || null, values);
  refresh();
}

// ── Sponsors ─────────────────────────────────────────────────────────────
export async function saveSponsor(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const values = {
    name: str(fd, "name", 80),
    tier: str(fd, "tier") === "main" ? ("main" as const) : ("official" as const),
    logoUrl: cleanUrl(str(fd, "logoUrl", 500)),
    blurb: str(fd, "blurb", 600),
    website: cleanUrl(str(fd, "website", 300)),
    sort: int(fd, "sort"),
    published: on(fd, "published"),
  };
  if (!values.name) return;
  const db = await getDb();
  if (id) await db.update(schema.sponsors).set(values).where(eq(schema.sponsors.id, id));
  else await db.insert(schema.sponsors).values(values);
  await audit(id ? "update" : "create", "sponsor", id || null, values);
  refresh();
}

// ── Affiche officielle (une seule) ───────────────────────────────────────
export async function savePoster(fd: FormData) {
  await requireAdmin();
  const imageUrl = cleanUrl(str(fd, "imageUrl", 500));
  const pdfUrl = cleanUrl(str(fd, "pdfUrl", 500)) || null;
  const published = on(fd, "published");
  if (!imageUrl) return;
  const db = await getDb();
  const [existing] = await db.select().from(schema.eventPoster).limit(1);
  if (existing) await db.update(schema.eventPoster).set({ imageUrl, pdfUrl, published, updatedAt: new Date() }).where(eq(schema.eventPoster.id, existing.id));
  else await db.insert(schema.eventPoster).values({ imageUrl, pdfUrl, published });
  await audit("save", "event_poster", existing?.id ?? null, { imageUrl, pdfUrl, published });
  refresh();
}

// ── FAQ ──────────────────────────────────────────────────────────────────
export async function saveFaq(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const values = { question: str(fd, "question", 200), answer: str(fd, "answer", 1000), sort: int(fd, "sort"), published: on(fd, "published") };
  if (!values.question || !values.answer) return;
  const db = await getDb();
  if (id) await db.update(schema.faqItems).set(values).where(eq(schema.faqItems.id, id));
  else await db.insert(schema.faqItems).values(values);
  await audit(id ? "update" : "create", "faq_item", id || null, values);
  refresh();
}

// ── Textes éditables ─────────────────────────────────────────────────────
export async function saveContent(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const diff: Record<string, string> = {};
  for (const key of Object.keys(CONTENT_DEFAULTS)) {
    const value = str(fd, key, 600);
    diff[key] = value;
    await db.insert(schema.contentBlocks).values({ key, value }).onConflictDoUpdate({ target: schema.contentBlocks.key, set: { value } });
  }
  await audit("update", "content_blocks", null, diff);
  refresh();
}

// ── Suppressions (programme, sponsors, FAQ, affiche) ─────────────────────
/** L'entité est liée côté serveur (`deleteRow.bind(null, "sponsor")`) ; l'id vient du formulaire. */
export async function deleteRow(entity: "program_item" | "sponsor" | "faq_item" | "event_poster", fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const db = await getDb();
  if (entity === "program_item") await db.delete(schema.programItems).where(eq(schema.programItems.id, id));
  else if (entity === "sponsor") await db.delete(schema.sponsors).where(eq(schema.sponsors.id, id));
  else if (entity === "faq_item") await db.delete(schema.faqItems).where(eq(schema.faqItems.id, id));
  else if (entity === "event_poster") await db.delete(schema.eventPoster).where(eq(schema.eventPoster.id, id));
  else return;
  await audit("delete", entity, id);
  refresh();
}
