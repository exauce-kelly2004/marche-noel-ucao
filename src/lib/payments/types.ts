/** Interface unique de paiement : un adaptateur par prestataire (mock, FedaPay, KkiaPay). */
export type PaymentState = "pending" | "success" | "failed";

export type CheckoutInput = {
  amount: number; // FCFA, toujours calculé côté serveur
  ref: string; // MDN26-ST-0001 ou MDN26-CMD-0001
  description: string;
  customer: { name: string; email: string; phone: string };
  returnUrl: string; // /confirmation/[ref]
  webhookUrl: string; // /api/webhooks/payment
};

export type CheckoutResult = { redirectUrl: string; providerTxId: string };

export type PaymentEvent = { providerTxId: string; status: PaymentState; amount?: number; raw: unknown };

export interface PaymentProvider {
  readonly name: string;
  /** Crée la transaction chez le prestataire et renvoie l'URL de paiement. */
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  /** Vérifie la signature du webhook ; null si elle est invalide. */
  verifyWebhook(rawBody: string, headers: Headers): Promise<PaymentEvent | null>;
  /** Interroge le prestataire (utilisé au retour sur /confirmation). */
  getStatus(providerTxId: string): Promise<PaymentState>;
}
