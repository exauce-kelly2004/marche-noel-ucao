import { desc } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, dateFr, td, th } from "@/components/admin/bits";
import { getDb, schema } from "@/db";
import { fcfa } from "@/lib/constants";

export default async function AdminPayments() {
  const db = await getDb();
  const [pays, stands, orders] = await Promise.all([
    db.select().from(schema.payments).orderBy(desc(schema.payments.createdAt)),
    db.select({ id: schema.standBookings.id, ref: schema.standBookings.ref, status: schema.standBookings.status }).from(schema.standBookings),
    db.select({ id: schema.ticketOrders.id, ref: schema.ticketOrders.ref, status: schema.ticketOrders.status }).from(schema.ticketOrders),
  ]);
  const target = new Map([...stands, ...orders].map((x) => [x.id, x]));
  const ok = pays.filter((p) => p.status === "success");
  const total = ok.reduce((a, p) => a + p.amount, 0);

  return (
    <>
      <Head title="Paiements" sub={`${ok.length} transaction${ok.length > 1 ? "s" : ""} réussie${ok.length > 1 ? "s" : ""} · ${fcfa(total)} FCFA encaissés`} />
      <Card title="Transactions" sub="Rapprochement : une transaction réussie doit correspondre à une réservation ou une commande payée.">
        {pays.length === 0 ? <Empty>Aucune transaction pour le moment.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead><tr><th className={th}>Date</th><th className={th}>Prestataire</th><th className={th}>Transaction</th><th className={th}>Objet</th><th className={th}>Montant</th><th className={th}>Statut</th><th className={th}>Rapprochement</th></tr></thead>
              <tbody>
                {pays.map((p) => {
                  const tg = target.get(p.targetId);
                  // Cohérent si « réussi » ⇔ cible payée (ou masquée, donc payée).
                  const paid = tg ? tg.status === "paid" || tg.status === "hidden" : false;
                  const coherent = (p.status === "success") === paid || (p.status !== "success" && paid);
                  return (
                    <tr key={p.id}>
                      <td className={`${td} whitespace-nowrap text-[13px] text-ink-2`}>{dateFr(p.createdAt)}</td>
                      <td className={td}>{p.provider}</td>
                      <td className={`${td} break-all text-[13px]`}>{p.providerTxId}</td>
                      <td className={td}>
                        {p.targetType === "stand" ? <Link href={`/admin/stands/${p.targetId}`} className="font-bold">{tg?.ref ?? "Stand"}</Link> : <Link href="/admin/billetterie" className="font-bold">{tg?.ref ?? "Commande"}</Link>}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{fcfa(p.amount)} F</td>
                      <td className={td}><Badge status={p.status} /></td>
                      <td className={`${td} text-[13px] font-bold ${coherent ? "text-success" : "text-red"}`}>{coherent ? "OK" : "À vérifier"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
