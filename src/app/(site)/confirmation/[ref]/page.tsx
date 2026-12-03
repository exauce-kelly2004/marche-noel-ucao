import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import AutoRefresh from "@/components/AutoRefresh";
import StandKiosk from "@/components/StandKiosk";
import { TicketCard, hhmm } from "@/components/ui";
import { getDb, schema } from "@/db";
import { fcfa, publicName } from "@/lib/constants";
import { ensureTickets, refreshPendingPayment } from "@/lib/fulfill";
import { mockEnabled } from "@/lib/payments/mock";
import { qrSvg, verifyRefKey } from "@/lib/qr";

export const metadata: Metadata = { title: "Confirmation", robots: { index: false } };

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ k?: string }> };

export default async function ConfirmationPage({ params, searchParams }: Props) {
  const [{ ref }, { k }] = await Promise.all([params, searchParams]);
  const isStand = ref.startsWith("MDN26-ST-");
  if (!isStand && !ref.startsWith("MDN26-CMD-")) notFound();

  // Référence devinable : sans la clé signée du lien, aucune donnée personnelle n'est affichée.
  if (!verifyRefKey(ref, k)) {
    return (
      <Shell icon="!" tone="pending" title="Lien incomplet">
        <p className="mb-8 mt-0 text-[17px] text-ink-2">Ouvrez le lien complet reçu après votre paiement ou dans votre e-mail de confirmation.</p>
        <HomeLink />
      </Shell>
    );
  }

  const db = await getDb();
  const lastPayment = async (id: string) =>
    (await db.select().from(schema.payments).where(eq(schema.payments.targetId, id)).orderBy(desc(schema.payments.createdAt)).limit(1))[0];

  if (isStand) {
    const s = schema.standBookings;
    let [stand] = await db.select().from(s).where(eq(s.ref, ref)).limit(1);
    if (!stand) notFound();
    if (stand.status === "pending") {
      await refreshPendingPayment(stand.id);
      [stand] = await db.select().from(s).where(eq(s.id, stand.id)).limit(1);
    }
    if (stand.status === "pending") return <Pending refValue={ref} k={k!} failed={(await lastPayment(stand.id))?.status === "failed"} what="votre stand" />;
    if (stand.status === "cancelled") return <Shell icon="×" tone="red" title="Réservation annulée"><HomeLink /></Shell>;
    return (
      <Shell icon="✓" tone="success" title="Paiement confirmé">
        <p className="mb-[6px] mt-0 text-[17px] text-ink-2">Réservation {stand.ref} · {stand.exhibitorType === "internal" ? "Étudiant UCAO-UUC" : "Externe"} · {fcfa(stand.amount)} FCFA</p>
        <p className="mb-10 mt-0 text-[15px] text-ink-2">
          {stand.status === "paid" ? "Votre stand est publié sur le site. Une confirmation vous a été envoyée par e-mail." : "Votre réservation est payée. Votre stand est momentanément masqué par l'organisation."}
        </p>
        <div className="mx-auto mb-9 grid max-w-[720px] grid-cols-1 items-center gap-8 text-left sm:grid-cols-2">
          <StandKiosk standName={stand.standName} productName={stand.productName} category={stand.category} exhibitor={publicName(stand.firstName, stand.lastName)} photoUrl={stand.photoStatus === "rejected" ? null : (stand.photoCutoutUrl ?? stand.photoOriginalUrl)} />
          <dl className="m-0 grid grid-cols-[100px_1fr] gap-y-3 text-[15px]">
            {[["Exposant", `${stand.firstName} ${stand.lastName}`], ["Stand", stand.standName], ["Produit", stand.productName], ["Catégorie", stand.category], ["Durée", "3 jours · 16 au 18 décembre"], ["Lieu", "Site Saint-Jean, Cotonou"]].map(([a, b]) => (
              <div key={a} className="contents"><dt className="text-ink-2">{a}</dt><dd className="m-0 font-bold">{b}</dd></div>
            ))}
          </dl>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/stands" className="btn btn-red inline-flex h-14 items-center rounded-full px-[26px] font-bold">Voir les stands</Link>
          <HomeLink />
        </div>
      </Shell>
    );
  }

  const o = schema.ticketOrders;
  let [order] = await db.select().from(o).where(eq(o.ref, ref)).limit(1);
  if (!order) notFound();
  if (order.status === "pending") {
    await refreshPendingPayment(order.id);
    [order] = await db.select().from(o).where(eq(o.id, order.id)).limit(1);
  }
  if (order.status === "pending") return <Pending refValue={ref} k={k!} failed={(await lastPayment(order.id))?.status === "failed"} what="vos tickets" />;
  if (order.status === "cancelled") return <Shell icon="×" tone="red" title="Commande annulée"><HomeLink /></Shell>;

  await ensureTickets(order); // auto-réparation si la création avait été interrompue
  const list = await db.select().from(schema.tickets).where(eq(schema.tickets.orderId, order.id)).orderBy(asc(schema.tickets.number));
  const qrs = await Promise.all(list.map((t) => qrSvg(t.code)));
  return (
    <Shell icon="✓" tone="success" title="Paiement confirmé">
      <p className="mb-[6px] mt-0 text-[17px] text-ink-2">Commande {order.ref} · {order.quantity} ticket{order.quantity > 1 ? "s" : ""} · {fcfa(order.amount)} FCFA</p>
      <p className="mb-10 mt-0 text-[15px] text-ink-2">Vos tickets ont aussi été envoyés par e-mail. Présentez le QR code à l&apos;entrée.</p>
      <div className="mx-auto mb-9 grid max-w-[620px] gap-[18px]">
        {list.map((t, i) => (
          <Link key={t.id} href={`/ticket/${t.code}`} className="block text-ink hover:text-ink" aria-label={`Ouvrir le ticket de ${t.holderName}`}>
            <TicketCard holderName={t.holderName} number={t.number} qr={qrs[i]} status={t.status} usedAt={hhmm(t.checkedInAt)} />
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <a href={`/api/tickets/${order.ref}/pdf?k=${k}`} className="btn btn-red inline-flex h-14 items-center rounded-full px-[26px] font-bold">Télécharger les tickets (PDF)</a>
        <HomeLink />
      </div>
    </Shell>
  );
}

function Shell({ icon, tone, title, children }: { icon: string; tone: "success" | "pending" | "red"; title: string; children: React.ReactNode }) {
  const c = tone === "success" ? "bg-success-bg text-success" : tone === "pending" ? "bg-pending-bg text-pending" : "bg-red-50 text-red";
  return (
    <section className="wrap max-w-[1000px] pb-[72px] pt-14 text-center lg:pb-28 lg:pt-20">
      <span className={`reveal mb-5 inline-flex h-[76px] w-[76px] items-center justify-center rounded-full text-[36px] ${c}`} aria-hidden>{icon}</span>
      <h1 className="mb-[10px] mt-0 font-serif text-[36px] font-medium lg:text-[52px]">{title}</h1>
      {children}
    </section>
  );
}

const HomeLink = () => (
  <Link href="/" className="btn inline-flex h-14 items-center rounded-full border-[1.5px] border-ink px-[26px] font-bold text-ink hover:text-ink">Retour à l&apos;accueil</Link>
);

function Pending({ refValue, k, failed, what }: { refValue: string; k: string; failed: boolean; what: string }) {
  const retry = mockEnabled() ? `/paiement-test/${refValue}?k=${k}` : null;
  const isStandOrder = refValue.startsWith("MDN26-ST-");
  if (failed) {
    return (
      <Shell icon="×" tone="red" title="Le paiement n'a pas abouti">
        <p className="mb-8 mt-0 text-[17px] text-ink-2">Référence {refValue}. Aucun montant n&apos;a été validé : {what} ne {what === "votre stand" ? "sera publié" : "seront émis"} qu&apos;après un paiement confirmé.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={isStandOrder ? "/stands" : "/billetterie"} className="btn btn-red inline-flex h-14 items-center rounded-full px-[26px] font-bold">{isStandOrder ? "Voir les stands" : "Recommencer"}</Link>
          <HomeLink />
        </div>
      </Shell>
    );
  }
  return (
    <Shell icon="…" tone="pending" title="Paiement en attente">
      <p className="mb-3 mt-0 text-[17px] text-ink-2">Référence {refValue}. Nous attendons la confirmation de votre paiement.</p>
      <div className="mb-8"><AutoRefresh /></div>
      <div className="flex flex-wrap justify-center gap-3">
        {retry && <Link href={retry} className="btn btn-red inline-flex h-14 items-center rounded-full px-[26px] font-bold">Reprendre le paiement</Link>}
        <HomeLink />
      </div>
    </Shell>
  );
}
