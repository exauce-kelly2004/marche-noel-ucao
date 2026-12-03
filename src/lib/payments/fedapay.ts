import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentEvent, PaymentProvider, PaymentState } from "./types";

/**
 * Adaptateur FedaPay — SQUELETTE à valider avec la clé du BEE (jamais testé en réel).
 * Doc : https://docs.fedapay.com — API REST, clé secrète en Bearer.
 *  1. POST {base}/v1/transactions            → crée la transaction (montant XOF, callback_url)
 *  2. POST {base}/v1/transactions/{id}/token → renvoie { token, url } : URL de paiement
 *  3. Webhook : en-tête X-FEDAPAY-SIGNATURE « t=<timestamp>,s=<hmac_sha256(t.payload)> »
 *  4. GET  {base}/v1/transactions/{id}       → statut (approved | declined | canceled | pending…)
 * Vérifier ces formats dans la documentation au moment du branchement.
 */
const base = () =>
  process.env.PAYMENT_ENV === "live" ? "https://api.fedapay.com" : "https://sandbox-api.fedapay.com";
const auth = () => ({
  Authorization: `Bearer ${process.env.PAYMENT_API_KEY}`,
  "Content-Type": "application/json",
});

const mapStatus = (s: string): PaymentState =>
  s === "approved" || s === "transferred"
    ? "success"
    : s === "declined" || s === "canceled" || s === "refunded"
      ? "failed"
      : "pending";

export const fedapayProvider: PaymentProvider = {
  name: "fedapay",
  async createCheckout({ amount, ref, description, customer, returnUrl }) {
    const [firstname, ...rest] = customer.name.split(" ");
    const res = await fetch(`${base()}/v1/transactions`, {
      method: "POST",
      headers: auth(),
      body: JSON.stringify({
        description: `${description} (${ref})`,
        amount,
        currency: { iso: "XOF" },
        callback_url: returnUrl,
        custom_metadata: { ref },
        customer: { firstname, lastname: rest.join(" ") || firstname, email: customer.email },
      }),
    });
    if (!res.ok) throw new Error(`FedaPay : création refusée (${res.status})`);
    const tx = ((await res.json()) as Record<string, { id: number }>)["v1/transaction"];
    const tok = await fetch(`${base()}/v1/transactions/${tx.id}/token`, { method: "POST", headers: auth() });
    if (!tok.ok) throw new Error(`FedaPay : jeton refusé (${tok.status})`);
    const { url } = (await tok.json()) as { url: string };
    return { redirectUrl: url, providerTxId: String(tx.id) };
  },
  async verifyWebhook(rawBody, headers): Promise<PaymentEvent | null> {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    const header = headers.get("x-fedapay-signature");
    if (!secret || !header) return null;
    const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
    if (!parts.t || !parts.s) return null;
    const good = Buffer.from(createHmac("sha256", secret).update(`${parts.t}.${rawBody}`).digest("hex"));
    const got = Buffer.from(parts.s);
    if (got.length !== good.length || !timingSafeEqual(got, good)) return null;
    const evt = JSON.parse(rawBody) as { entity?: { id: number; status: string; amount: number } };
    if (!evt.entity) return null;
    return {
      providerTxId: String(evt.entity.id),
      status: mapStatus(evt.entity.status),
      amount: evt.entity.amount,
      raw: evt,
    };
  },
  async getStatus(providerTxId) {
    const res = await fetch(`${base()}/v1/transactions/${providerTxId}`, { headers: auth() });
    if (!res.ok) return "pending";
    const tx = ((await res.json()) as Record<string, { status: string }>)["v1/transaction"];
    return mapStatus(tx?.status ?? "pending");
  },
};
