import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, btnGhost, dateFr, td, th } from "@/components/admin/bits";
import { Submit } from "@/components/admin/ui";
import { hhmm } from "@/components/ui";
import { getDb, schema } from "@/db";
import { fcfa } from "@/lib/constants";
import { confirmationPath } from "@/lib/qr";
import { cancelOrder, cancelTicket, resendOrderMail } from "../../actions";

export default async function AdminTickets() {
  const db = await getDb();
  const [orders, tickets] = await Promise.all([
    db.select().from(schema.ticketOrders).orderBy(desc(schema.ticketOrders.createdAt)),
    db.select().from(schema.tickets).orderBy(asc(schema.tickets.number)),
  ]);
  const ghost = "bg-white text-ink border border-solid border-field !h-8 !px-3 !text-[13px]";
  const used = tickets.filter((t) => t.status === "used").length;

  return (
    <>
      <Head title="Billetterie" sub={`${tickets.filter((t) => t.status !== "cancelled").length} tickets émis · ${used} entrée${used > 1 ? "s" : ""} validée${used > 1 ? "s" : ""}`}>
        <a href="/api/admin/tickets/export" className={btnGhost}>Exporter en CSV</a>
        <Link href="/admin/scan" className="inline-flex h-10 items-center rounded-[10px] bg-red px-4 text-[14px] font-bold text-white hover:text-white">Scanner</Link>
      </Head>
      <Card title="Commandes">
        {orders.length === 0 ? <Empty>Aucune commande pour le moment.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead><tr><th className={th}>Réf.</th><th className={th}>Acheteur</th><th className={th}>Tickets</th><th className={th}>Montant</th><th className={th}>Statut</th><th className={th}>Date</th><th className={th} /></tr></thead>
              <tbody>
                {orders.map((o) => {
                  const mine = tickets.filter((t) => t.orderId === o.id);
                  return (
                    <tr key={o.id}>
                      <td className={`${td} whitespace-nowrap text-[13px]`}>{o.ref}</td>
                      <td className={td}><strong className="block">{o.buyerName}</strong><span className="text-[13px] text-ink-2">{o.phone} · {o.email}</span></td>
                      <td className={td}>
                        {o.status !== "paid" ? <span className="text-ink-2">{o.quantity} demandé{o.quantity > 1 ? "s" : ""}</span> : (
                          <ul className="m-0 flex list-none flex-col gap-1 p-0">
                            {mine.map((t) => (
                              <li key={t.id} className="flex flex-wrap items-center gap-2 text-[13px]">
                                <Link href={`/t/${t.code}`} className="font-bold">{t.number}</Link>
                                <span>{t.holderName}</span>
                                <Badge status={t.status} label={t.status === "used" ? `Utilisé à ${hhmm(t.checkedInAt)}` : undefined} />
                                {t.status === "valid" && <form action={cancelTicket}><input type="hidden" name="id" value={t.id} /><Submit className={ghost} confirm={`Annuler le ticket ${t.number} ? Il sera refusé à l'entrée.`}>Annuler</Submit></form>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{fcfa(o.amount)} F</td>
                      <td className={td}><Badge status={o.status === "paid" ? "orderPaid" : o.status} /></td>
                      <td className={`${td} whitespace-nowrap text-[13px] text-ink-2`}>{dateFr(o.paidAt ?? o.createdAt)}</td>
                      <td className={`${td} text-right`}>
                        <div className="flex flex-col items-end gap-1">
                          {o.status === "paid" && <Link href={confirmationPath(o.ref)} target="_blank" className="text-[13px] font-bold">Tickets</Link>}
                          {o.status === "paid" && <form action={resendOrderMail}><input type="hidden" name="id" value={o.id} /><Submit className={ghost}>Renvoyer l&apos;e-mail</Submit></form>}
                          {o.status === "pending" && <form action={cancelOrder}><input type="hidden" name="id" value={o.id} /><Submit className={ghost} confirm="Annuler cette commande non payée ?">Annuler</Submit></form>}
                        </div>
                      </td>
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
