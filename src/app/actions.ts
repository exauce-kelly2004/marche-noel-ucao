"use server";

import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { siteUrl } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { processPaymentEvent } from "@/lib/fulfill";
import { getPaymentProvider } from "@/lib/payments";
import { mockEnabled } from "@/lib/payments/mock";
import { confirmationPath, verifyRefKey } from "@/lib/qr";
import { rateLimit } from "@/lib/server-utils";
import { fieldErrors, ticketOrderSchema } from "@/lib/validation";

export type ActionResult = { ok: true; url: string } | { ok: false; error: string; fields?: Record<string, string> };

const GENERIC = "Une erreur est survenue. Réessayez dans un instant ou contactez l'infoline.";

/** Commande de tickets : `pending`, montant serveur ; les tickets ne sont créés qu'au paiement. */
export async function createTicketOrder(input: unknown): Promise<ActionResult> {
  if (!(await rateLimit("tickets", 8, 10 * 60_000))) return { ok: false, error: "Trop de tentatives. Réessayez dans quelques minutes." };
  const parsed = ticketOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Vérifiez les champs du formulaire.", fields: fieldErrors(parsed.error) };
  const d = parsed.data;
  try {
    const settings = await getSettings();
    if (!settings.ticketsOpen) return { ok: false, error: "La billetterie est fermée pour le moment." };
    if (d.quantity > settings.ticketMaxPerOrder) return { ok: false, error: `${settings.ticketMaxPerOrder} tickets maximum par commande.` };
    const unitPrice = settings.prices.ticket;
    const amount = unitPrice * d.quantity;
    // Un nom par ticket ; à défaut, celui de l'acheteur.
    const holderNames = Array.from({ length: d.quantity }, (_, i) => d.holderNames[i]?.trim() || d.buyerName);
    const db = await getDb();
    const [order] = await db
      .insert(schema.ticketOrders)
      .values({
        ref: sql`'MDN26-CMD-' || lpad(nextval('order_ref_seq')::text, 4, '0')`,
        buyerName: d.buyerName,
        phone: d.phone,
        email: d.email,
        quantity: d.quantity,
        holderNames,
        unitPrice,
        amount,
        status: "pending",
      })
      .returning();
    const url = await startCheckout({
      targetType: "ticket_order",
      targetId: order.id,
      ref: order.ref,
      amount,
      description: `${d.quantity} ticket(s) — Soirée festive du 18 décembre`,
      customer: { name: d.buyerName, email: d.email, phone: d.phone },
    });
    return { ok: true, url };
  } catch (e) {
    console.error("[createTicketOrder]", e);
    return { ok: false, error: GENERIC };
  }
}

async function startCheckout(o: {
  targetType: "stand" | "ticket_order";
  targetId: string;
  ref: string;
  amount: number;
  description: string;
  customer: { name: string; email: string; phone: string };
}): Promise<string> {
  const provider = getPaymentProvider();
  const base = siteUrl();
  const checkout = await provider.createCheckout({
    amount: o.amount,
    ref: o.ref,
    description: o.description,
    customer: o.customer,
    returnUrl: `${base}${confirmationPath(o.ref)}`,
    webhookUrl: `${base}/api/webhooks/payment`,
  });
  const db = await getDb();
  await db.insert(schema.payments).values({
    provider: provider.name,
    providerTxId: checkout.providerTxId,
    targetType: o.targetType,
    targetId: o.targetId,
    amount: o.amount,
    status: "pending",
  });
  // Le mode démonstration a besoin de la clé du lien pour revenir sur la confirmation.
  return provider.name === "mock" ? `${checkout.redirectUrl}?k=${confirmationPath(o.ref).split("k=")[1]}` : checkout.redirectUrl;
}

/**
 * Mode démonstration uniquement : simule la confirmation du prestataire en appelant
 * exactement le même traitement que le webhook. Réservé au développement local.
 */
export async function simulateMockPayment(formData: FormData) {
  const ref = String(formData.get("ref") ?? "");
  const key = String(formData.get("k") ?? "");
  const outcome = formData.get("outcome") === "failed" ? "failed" : "success";
  if (!mockEnabled()) throw new Error("Paiement de démonstration désactivé.");
  if (!verifyRefKey(ref, key)) throw new Error("Lien de paiement invalide.");
  const db = await getDb();
  const [pay] = await db.select().from(schema.payments).where(eq(schema.payments.providerTxId, `mock_${ref}`)).limit(1);
  if (!pay) throw new Error("Transaction introuvable.");
  await processPaymentEvent({ providerTxId: pay.providerTxId, status: outcome, amount: pay.amount, raw: { simulated: true, outcome } });
  redirect(confirmationPath(ref));
}
