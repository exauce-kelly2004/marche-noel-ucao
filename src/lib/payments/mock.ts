import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentEvent, PaymentProvider } from "./types";

/**
 * Adaptateur de démonstration : redirige vers /paiement-test/[ref] où un bouton
 * « Simuler le paiement réussi » déclenche le même traitement que le webhook.
 * Réservé au développement local.
 */
export const mockEnabled = () =>
  process.env.NODE_ENV !== "production" &&
  process.env.VERCEL !== "1" &&
  (process.env.PAYMENT_PROVIDER ?? "mock") === "mock" &&
  process.env.PAYMENT_ENV !== "live";

const secret = () => process.env.PAYMENT_WEBHOOK_SECRET || process.env.SESSION_SECRET || "";

export const mockSign = (body: string) => createHmac("sha256", secret()).update(body).digest("hex");

export const mockProvider: PaymentProvider = {
  name: "mock",
  async createCheckout({ ref }) {
    if (!mockEnabled()) throw new Error("Le paiement de démonstration est réservé au développement local.");
    return { redirectUrl: `/paiement-test/${ref}`, providerTxId: `mock_${ref}` };
  },
  async verifyWebhook(rawBody, headers): Promise<PaymentEvent | null> {
    if (!mockEnabled() || !secret()) return null;
    const sig = Buffer.from(headers.get("x-mock-signature") ?? "");
    const good = Buffer.from(mockSign(rawBody));
    if (sig.length !== good.length || !timingSafeEqual(sig, good)) return null;
    const data = JSON.parse(rawBody) as { providerTxId: string; status: PaymentEvent["status"]; amount?: number };
    return { providerTxId: data.providerTxId, status: data.status, amount: data.amount, raw: data };
  },
  async getStatus() {
    // Pas de prestataire distant : le statut ne change que par la simulation.
    return "pending";
  },
};
