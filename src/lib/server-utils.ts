import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { headers } from "next/headers";
import { getDb, schema } from "@/db";

// ── Limitation d'envois (en mémoire, par instance) ───────────────────────
const hits = new Map<string, number[]>();

/** Adresse du client (sur Vercel, x-forwarded-for est imposé par la plateforme). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local").slice(0, 64);
}

export async function rateLimit(bucket: string, max: number, windowMs: number): Promise<boolean> {
  const ip = await clientIp();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) return false;
  list.push(now);
  hits.set(key, list);
  return true;
}

// ── Journal d'audit (ne fait jamais échouer l'action) ────────────────────
export async function audit(action: string, entity: string, entityId?: string | null, diff?: unknown) {
  try {
    const db = await getDb();
    await db.insert(schema.auditLogs).values({ action, entity, entityId: entityId ?? null, diff: diff ?? null });
  } catch (e) {
    console.error("[audit]", e);
  }
}

// ── E-mails (Resend). Sans RESEND_API_KEY : journalisé, jamais bloquant ──
export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[mail] non envoyé (RESEND_API_KEY absent) → ${to} · ${subject}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Marché de Noël UCAO-UUC <onboarding@resend.dev>",
        to,
        subject,
        html,
      }),
    });
    if (!res.ok) console.error("[mail] échec", res.status, await res.text());
  } catch (e) {
    console.error("[mail]", e);
  }
}

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ESC[c]);

export function mailLayout(title: string, body: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1C1416"><div style="background:#C8102E;color:#fff;padding:24px 28px;border-radius:16px 16px 0 0"><div style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;opacity:.85">Marché de Noël UCAO-UUC · 16, 17 &amp; 18 décembre 2026</div><div style="font-size:26px;font-weight:700;margin-top:6px">${esc(title)}</div></div><div style="background:#FBF6F1;padding:28px;border-radius:0 0 16px 16px;font-size:15px;line-height:1.6">${body}<p style="color:#5C5254;font-size:13px;margin-top:24px">Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou</p></div></div>`;
}

// ── Stockage des fichiers ────────────────────────────────────────────────
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD = 5 * 1024 * 1024;

/**
 * Vercel Blob si BLOB_READ_WRITE_TOKEN est défini, sinon public/uploads (local uniquement).
 */
export async function saveUpload(file: File, folder: string, allowPdf = false): Promise<string> {
  const ext = IMAGE_TYPES[file.type] ?? (allowPdf && file.type === "application/pdf" ? "pdf" : null);
  if (!ext) throw new Error("Format non accepté (JPG, PNG ou WebP).");
  if (file.size > (ext === "pdf" ? 4 * MAX_UPLOAD : MAX_UPLOAD)) throw new Error("Fichier trop lourd (5 Mo maximum).");
  const name = `${folder}/${randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("BLOB_READ_WRITE_TOKEN est requis en production.");
  const dest = path.join(process.cwd(), "public", "uploads", name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

/** Seules les URLs issues de notre propre stockage sont acceptées dans les formulaires. */
export function isOurUpload(url: string): boolean {
  if (/^\/uploads\/[\w/-]+\.(jpg|png|webp)$/.test(url)) return !process.env.VERCEL;
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" &&
      u.hostname.endsWith(".public.blob.vercel-storage.com") &&
      /\.(jpg|png|webp)$/.test(u.pathname)
    );
  } catch {
    return false;
  }
}
