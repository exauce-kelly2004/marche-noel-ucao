import "server-only";
import { and, eq, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { TicketOrder } from "@/db/schema";
import { fcfa, siteUrl } from "./constants";
import { getPaymentProvider } from "./payments";
import type { PaymentEvent } from "./payments/types";
import { confirmationPath, newTicketCode } from "./qr";
import { esc, mailLayout, sendMail } from "./server-utils";

/**
 * Crée les tickets manquants d'une commande payée (idempotent : ne recrée jamais un ticket existant).
 */
export async function ensureTickets(order: TicketOrder) {
  const db = await getDb();
  const existing = await db.select().from(schema.tickets).where(eq(schema.tickets.orderId, order.id));
  for (let i = existing.length; i < order.quantity; i++) {
    await db.insert(schema.tickets).values({
      orderId: order.id,
      number: sql`'MDN26-TK-' || lpad(nextval('ticket_num_seq')::text, 4, '0')`,
      code: newTicketCode(),
      holderName: order.holderNames[i]?.trim() || order.buyerName,
    });
  }
}

/**
 * SEUL endroit où un paiement devient « payé ». Appelé par le webhook vérifié, par la vérification
 * serveur au retour de paiement, et par la simulation du mode démonstration.
 * Idempotent : un `provider_tx_id` déjà traité est ignoré.
 */
export async function processPaymentEvent(evt: PaymentEvent): Promise<"processed" | "ignored"> {
  if (evt.status === "pending") return "ignored";
  const db = await getDb();
  const p = schema.payments;
  const [pay] = await db.select().from(p).where(eq(p.providerTxId, evt.providerTxId)).limit(1);
  if (!pay) return "ignored";

  if (evt.status === "failed") {
    await db.update(p).set({ status: "failed", raw: evt.raw ?? null }).where(and(eq(p.id, pay.id), eq(p.status, "pending")));
    return "processed";
  }
  if (evt.amount !== undefined && Number(evt.amount) !== pay.amount) {
    console.error(`[paiement] montant inattendu pour ${evt.providerTxId} : ${evt.amount} ≠ ${pay.amount}`);
    return "ignored";
  }
  // Prise atomique : une seule requête concurrente peut passer la transaction à « success ».
  const claimed = await db
    .update(p)
    .set({ status: "success", raw: evt.raw ?? null })
    .where(and(eq(p.id, pay.id), ne(p.status, "success")))
    .returning({ id: p.id });
  if (claimed.length === 0) return "ignored";

  const now = new Date();
  if (pay.targetType === "stand") {
    const s = schema.standBookings;
    const [stand] = await db
      .update(s)
      .set({ status: "paid", paidAt: now, publishedAt: now, updatedAt: now })
      .where(and(eq(s.id, pay.targetId), eq(s.status, "pending")))
      .returning();
    if (stand) {
      await sendMail(
        stand.email,
        `Votre stand « ${stand.standName} » est confirmé`,
        mailLayout(
          "Votre stand est confirmé",
          `<p>Bonjour ${esc(stand.firstName)},</p><p>Nous avons bien reçu votre paiement de <strong>${fcfa(stand.amount)} FCFA</strong> (réf. ${stand.ref}). Votre stand <strong>${esc(stand.standName)}</strong> est maintenant publié sur le site.</p><p><a href="${siteUrl()}${confirmationPath(stand.ref)}">Voir ma confirmation</a></p>`,
        ),
      );
    }
  } else {
    const o = schema.ticketOrders;
    const [order] = await db
      .update(o)
      .set({ status: "paid", paidAt: now })
      .where(and(eq(o.id, pay.targetId), eq(o.status, "pending")))
      .returning();
    if (order) {
      await ensureTickets(order);
      await sendTicketsMail(order);
    }
  }
  return "processed";
}

export async function sendTicketsMail(order: TicketOrder) {
  const link = `${siteUrl()}${confirmationPath(order.ref)}`;
  await sendMail(
    order.email,
    `Vos tickets pour la soirée festive du 18 décembre (${order.ref})`,
    mailLayout(
      "Vos tickets sont prêts",
      `<p>Bonjour ${esc(order.buyerName)},</p><p>Paiement confirmé : <strong>${order.quantity} ticket${order.quantity > 1 ? "s" : ""}</strong> · ${fcfa(order.amount)} FCFA (commande ${order.ref}).</p><p><a href="${link}">Afficher et télécharger mes tickets</a></p><p>Chaque ticket porte un nom et un QR code unique, valable une seule fois. Présentez-le à l'entrée de la soirée.</p>`,
    ),
  );
}

/**
 * Au retour sur /confirmation : si la cible est encore en attente, on interroge le prestataire
 * côté serveur. Le navigateur ne décide jamais du statut payé.
 */
export async function refreshPendingPayment(targetId: string) {
  const db = await getDb();
  const p = schema.payments;
  const pending = await db.select().from(p).where(and(eq(p.targetId, targetId), eq(p.status, "pending")));
  const provider = getPaymentProvider();
  for (const pay of pending) {
    if (pay.provider !== provider.name) continue;
    try {
      const status = await provider.getStatus(pay.providerTxId);
      if (status !== "pending") {
        await processPaymentEvent({ providerTxId: pay.providerTxId, status, raw: { source: "getStatus" } });
      }
    } catch (e) {
      console.error("[paiement] getStatus", e);
    }
  }
}
