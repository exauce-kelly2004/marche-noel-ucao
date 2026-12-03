import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import QRCode from "qrcode";
import { siteUrl } from "./constants";

function secret(): string {
  const s = process.env.QR_SECRET;
  if (!s) throw new Error("QR_SECRET manquant.");
  return s;
}

function sign(id: string): string {
  return createHmac("sha256", secret()).update(id).digest().subarray(0, 12).toString("base64url");
}

/** code = base64url(16 octets aléatoires) + "." + base64url(HMAC-SHA256(QR_SECRET, id)[0..12]) */
export function newTicketCode(): string {
  const id = randomBytes(16).toString("base64url");
  return `${id}.${sign(id)}`;
}

/** Vérifie la signature : sans la clé serveur, impossible de fabriquer un code valide. */
export function verifyTicketCode(code: string): boolean {
  const [id, sig, ...rest] = code.split(".");
  if (!id || !sig || rest.length) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b);
}

export const ticketUrl = (code: string) => `${siteUrl()}/t/${code}`;

export function qrSvg(code: string): Promise<string> {
  return QRCode.toString(ticketUrl(code), {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#1C1416", light: "#FFFFFF" },
  });
}

export function qrPng(code: string): Promise<Buffer> {
  return QRCode.toBuffer(ticketUrl(code), {
    margin: 1,
    width: 480,
    errorCorrectionLevel: "M",
    color: { dark: "#1C1416", light: "#FFFFFF" },
  });
}

/**
 * Les références (MDN26-CMD-0001) sont séquentielles, donc devinables : la page de confirmation
 * et le PDF exigent en plus cette clé signée, présente dans le lien remis à l'acheteur.
 */
export function refKey(ref: string): string {
  return createHmac("sha256", secret()).update(`ref:${ref}`).digest().subarray(0, 12).toString("base64url");
}

export function verifyRefKey(ref: string, key: string | undefined): boolean {
  if (!key) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(refKey(ref));
  return a.length === b.length && timingSafeEqual(a, b);
}

export const confirmationPath = (ref: string) => `/confirmation/${ref}?k=${refKey(ref)}`;
