import "server-only";
import { fedapayProvider } from "./fedapay";
import { kkiapayProvider } from "./kkiapay";
import { mockEnabled, mockProvider } from "./mock";
import type { PaymentProvider } from "./types";

/** Choix du prestataire via PAYMENT_PROVIDER (mock | fedapay | kkiapay). */
export function getPaymentProvider(): PaymentProvider {
  const configuredProvider = process.env.PAYMENT_PROVIDER;
  const isProductionDeployment = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const isLiveDeployment = process.env.VERCEL_ENV === "production" || (process.env.NODE_ENV === "production" && process.env.VERCEL !== "1");

  if (!configuredProvider && isProductionDeployment) {
    throw new Error("PAYMENT_PROVIDER doit être configuré explicitement hors du développement local.");
  }

  if (configuredProvider === "mock" || !configuredProvider) {
    if (!mockEnabled()) throw new Error("Le paiement mock est réservé au développement local.");
    return mockProvider;
  }

  if (isLiveDeployment && process.env.PAYMENT_ENV !== "live") {
    throw new Error("PAYMENT_ENV=live est obligatoire en production.");
  }

  switch (configuredProvider) {
    case "fedapay":
      return fedapayProvider;
    case "kkiapay":
      return kkiapayProvider;
    default:
      throw new Error(`PAYMENT_PROVIDER inconnu : ${configuredProvider}.`);
  }
}

export type { PaymentProvider } from "./types";
