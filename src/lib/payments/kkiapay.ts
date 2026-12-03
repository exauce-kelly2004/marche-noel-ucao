import { timingSafeEqual } from "node:crypto";
import type { PaymentEvent, PaymentProvider } from "./types";

/**
 * Adaptateur KkiaPay — SQUELETTE à compléter avec la clé du BEE (jamais testé en réel).
 * Doc : https://docs.kkiapay.me
 *  - KkiaPay ouvre son widget côté navigateur (pas de création de transaction côté serveur) :
 *    il faudra créer une page interne /paiement/kkiapay/[ref] qui charge le widget
 *    (clé publique, montant, `data: ref`). Cette page N'EXISTE PAS encore.
 *  - Webhook : en-tête « x-kkiapay-secret » = secret défini dans le tableau de bord KkiaPay.
 *  - Vérification serveur : SDK / API « transactions/status » avec les clés privées.
 * Vérifier ces formats dans la documentation au moment du branchement.
 */
export const kkiapayProvider: PaymentProvider = {
  name: "kkiapay",
  async createCheckout({ ref }) {
    return { redirectUrl: `/paiement/kkiapay/${ref}`, providerTxId: `kkiapay_${ref}` };
  },
  async verifyWebhook(rawBody, headers): Promise<PaymentEvent | null> {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    const got = headers.get("x-kkiapay-secret");
    if (!secret || !got) return null;
    const a = Buffer.from(got);
    const b = Buffer.from(secret);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const evt = JSON.parse(rawBody) as {
      transactionId: string;
      isPaymentSucces?: boolean;
      amount?: number;
      stateData?: string;
      event?: string;
    };
    // `stateData` porte notre référence : la transaction est rattachée par `kkiapay_<ref>`.
    if (!evt.stateData) return null;
    const ok = evt.isPaymentSucces === true || evt.event === "transaction.success";
    return {
      providerTxId: `kkiapay_${evt.stateData}`,
      status: ok ? "success" : "failed",
      amount: evt.amount,
      raw: evt,
    };
  },
  async getStatus() {
    // À brancher sur l'API de statut KkiaPay ; en attendant seul le webhook confirme.
    return "pending";
  },
};
