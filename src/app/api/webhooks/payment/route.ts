import { NextResponse } from "next/server";
import { processPaymentEvent } from "@/lib/fulfill";
import { getPaymentProvider } from "@/lib/payments";

export const dynamic = "force-dynamic";

/** Webhook du prestataire de paiement : signature vérifiée, traitement idempotent. */
export async function POST(req: Request) {
  const raw = await req.text();
  let evt;
  try {
    evt = await getPaymentProvider().verifyWebhook(raw, req.headers);
  } catch (e) {
    console.error("[webhook] vérification", e);
    evt = null;
  }
  if (!evt) return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  try {
    const result = await processPaymentEvent(evt);
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    console.error("[webhook] traitement", e);
    // 500 → le prestataire renverra l'événement ; le traitement étant idempotent, c'est sans risque.
    return NextResponse.json({ error: "Erreur de traitement" }, { status: 500 });
  }
}
