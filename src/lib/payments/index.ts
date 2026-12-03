import "server-only";
import { fedapayProvider } from "./fedapay";
import { kkiapayProvider } from "./kkiapay";
import { mockProvider } from "./mock";
import type { PaymentProvider } from "./types";

/** Choix du prestataire via PAYMENT_PROVIDER (mock | fedapay | kkiapay). */
export function getPaymentProvider(): PaymentProvider {
  switch (process.env.PAYMENT_PROVIDER ?? "mock") {
    case "fedapay":
      return fedapayProvider;
    case "kkiapay":
      return kkiapayProvider;
    default:
      return mockProvider;
  }
}

export type { PaymentProvider } from "./types";
