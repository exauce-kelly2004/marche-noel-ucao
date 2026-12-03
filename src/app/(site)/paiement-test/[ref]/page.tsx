import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { simulateMockPayment } from "@/app/actions";
import { getDb, schema } from "@/db";
import { fcfa } from "@/lib/constants";
import { mockEnabled } from "@/lib/payments/mock";
import { verifyRefKey } from "@/lib/qr";

export const metadata: Metadata = { title: "Paiement de démonstration", robots: { index: false } };

/** Page de paiement factice (adaptateur `mock`), réservée au développement local. */
export default async function MockPaymentPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ k?: string }> }) {
  const [{ ref }, { k }] = await Promise.all([params, searchParams]);
  if (!mockEnabled() || !verifyRefKey(ref, k)) notFound();
  const db = await getDb();
  const [pay] = await db.select().from(schema.payments).where(eq(schema.payments.providerTxId, `mock_${ref}`)).limit(1);
  if (!pay) notFound();

  return (
    <section className="bg-frost">
      <div className="wrap max-w-[560px] py-20">
        <div className="rounded-[20px] bg-white p-8 text-center lg:p-10">
          <p className="mx-auto mb-5 mt-0 inline-block rounded-full bg-pending-bg px-4 py-2 text-[12px] font-bold uppercase tracking-[.14em] text-pending">Mode démonstration</p>
          <h1 className="mb-2 mt-0 font-serif text-[34px] font-medium">Paiement en ligne</h1>
          <p className="mb-6 mt-0 text-[15px] text-ink-2">Aucun argent n&apos;est débité : cette page remplace provisoirement la page de paiement de l&apos;agrégateur, qui proposera ses propres moyens de paiement.</p>
          <dl className="mb-8 mt-0 grid grid-cols-2 gap-y-3 border-y border-line py-5 text-left text-[15px]">
            <dt className="text-ink-2">Référence</dt><dd className="m-0 text-right font-bold">{ref}</dd>
            <dt className="text-ink-2">Montant</dt><dd className="m-0 text-right font-serif text-[26px] text-red">{fcfa(pay.amount)} FCFA</dd>
          </dl>
          {pay.status === "pending" ? (
            <div className="flex flex-col gap-3">
              <form action={simulateMockPayment}>
                <input type="hidden" name="ref" value={ref} /><input type="hidden" name="k" value={k} /><input type="hidden" name="outcome" value="success" />
                <button type="submit" className="btn btn-red h-[60px] w-full rounded-full border-0 text-[17px] font-bold">Simuler le paiement réussi</button>
              </form>
              <form action={simulateMockPayment}>
                <input type="hidden" name="ref" value={ref} /><input type="hidden" name="k" value={k} /><input type="hidden" name="outcome" value="failed" />
                <button type="submit" className="h-[54px] w-full rounded-full border border-solid border-field bg-white text-[15px] font-bold text-ink">Simuler un échec</button>
              </form>
            </div>
          ) : (
            <a href={`/confirmation/${ref}?k=${k}`} className="btn btn-ink inline-flex h-14 items-center rounded-full px-7 font-bold">Voir la confirmation →</a>
          )}
        </div>
      </div>
    </section>
  );
}
