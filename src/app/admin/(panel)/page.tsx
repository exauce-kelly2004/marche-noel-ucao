/* eslint-disable @next/next/no-img-element */
import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, Pills, btnGhost, inp, lab, td, th } from "@/components/admin/bits";
import { Submit, Switch } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { fcfa } from "@/lib/constants";
import { getAdminCredentials } from "@/lib/admin-auth";
import { getSettings } from "@/lib/data";
import { savePrices, toggleSetting } from "../actions";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut = "" } = await searchParams;
  const db = await getDb();
  const s = schema.standBookings;
  const [settings, standStats, [tix], [orders], latest] = await Promise.all([
    getSettings(),
    db.select({ status: s.status, n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(${s.amount}) filter (where ${s.paidAt} is not null), 0)::int` }).from(s).groupBy(s.status),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.tickets).where(sql`${schema.tickets.status} <> 'cancelled'`),
    db.select({ total: sql<number>`coalesce(sum(${schema.ticketOrders.amount}), 0)::int` }).from(schema.ticketOrders).where(eq(schema.ticketOrders.status, "paid")),
    (statut === "paid" || statut === "pending"
      ? db.select().from(s).where(eq(s.status, statut))
      : db.select().from(s)
    ).orderBy(desc(s.createdAt)).limit(8),
  ]);
  const count = (k: string) => standStats.find((r) => r.status === k)?.n ?? 0;
  const standRevenue = standStats.reduce((a, r) => a + r.total, 0);
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date());

  const kpi = "rounded-[14px] bg-white px-[22px] py-5";
  const { passwordChanged } = await getAdminCredentials();
  return (
    <>
      <Head title="Tableau de bord" sub={today.charAt(0).toUpperCase() + today.slice(1)}>
        <Link href="/" target="_blank" className={btnGhost}>Voir le site</Link>
        <Link href="/admin/scan" className="inline-flex h-11 items-center rounded-[10px] bg-red px-[18px] text-[14px] font-bold text-white hover:text-white">Scanner les tickets</Link>
      </Head>

      {!passwordChanged && (
        <p className="mb-6 mt-0 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-pending-bg px-5 py-4 text-[14px] font-semibold text-pending" role="status">
          Vous utilisez encore le mot de passe initial. Changez-le pour être le seul à avoir accès au dashboard.
          <Link href="/admin/parametres" className="rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-white hover:text-white">Changer mon mot de passe</Link>
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={kpi}><p className="mb-2 mt-0 text-[13px] text-ink-2">Stands payés</p><p className="m-0 font-serif text-[34px]">{count("paid") + count("hidden")}</p><p className="mb-0 mt-[6px] text-[12px] text-success">{count("paid")} publié{count("paid") > 1 ? "s" : ""} sur le site</p></div>
        <div className={kpi}><p className="mb-2 mt-0 text-[13px] text-ink-2">Demandes en attente</p><p className="m-0 font-serif text-[34px]">{count("pending")}</p><p className="mb-0 mt-[6px] text-[12px] text-ink-2">paiement non reçu</p></div>
        <div className={kpi}><p className="mb-2 mt-0 text-[13px] text-ink-2">Tickets vendus</p><p className="m-0 font-serif text-[34px]">{tix.n}</p><p className="mb-0 mt-[6px] text-[12px] text-ink-2">soirée du 18</p></div>
        <div className="rounded-[14px] bg-ink px-[22px] py-5 text-white"><p className="mb-2 mt-0 text-[13px] text-white/65">Recettes totales</p><p className="m-0 font-serif text-[28px] lg:text-[34px]">{fcfa(standRevenue + orders.total)} FCFA</p><p className="mb-0 mt-[6px] text-[12px] text-white/65">stands + tickets</p></div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <div className="mb-[14px] flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-serif text-[22px] font-medium">Dernières demandes de stand</h2>
            <Pills base="/admin" param="statut" current={statut} options={[["", "Toutes"], ["paid", "Payées"], ["pending", "En attente"]]} />
          </div>
          {latest.length === 0 ? <Empty>Aucune demande pour le moment.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead><tr><th className={th}>Photo</th><th className={th}>Stand · produit</th><th className={th}>Exposant</th><th className={th}>Profil</th><th className={th}>Statut</th><th className={th} /></tr></thead>
                <tbody>
                  {latest.map((r) => (
                    <tr key={r.id}>
                      <td className={td}><img src={r.photoCutoutUrl ?? r.photoOriginalUrl} alt="" className="h-11 w-11 rounded-[10px] bg-sand object-contain" /></td>
                      <td className={td}><strong className="block">{r.standName}</strong><span className="text-[13px] text-ink-2">{r.productName}</span></td>
                      <td className={td}>{r.firstName} {r.lastName}</td>
                      <td className={`${td} text-ink-2`}>{r.exhibitorType === "internal" ? "Interne" : "Externe"}</td>
                      <td className={td}><Badge status={r.status} /></td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <Link href={`/admin/stands/${r.id}`} className="text-[13px] font-bold">Voir</Link>
                        {r.paidAt && <a href={`/api/admin/stands/${r.id}/affiche`} target="_blank" className="ml-3 text-[13px] font-bold text-ink-2">Affiche</a>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mb-0 mt-4"><Link href="/admin/stands" className="text-[13px] font-bold">Toutes les demandes →</Link></p>
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Réglages rapides" sub="Chaque interrupteur s'applique au site immédiatement.">
            <Switch name="standsOpen" on={settings.standsOpen} action={toggleSetting} label="Réservations de stands ouvertes" />
            <Switch name="ticketsOpen" on={settings.ticketsOpen} action={toggleSetting} label="Billetterie de la soirée ouverte" />
            <Switch name="programVisible" on={settings.programVisible} action={toggleSetting} label="Programme visible sur le site" />
            <Switch name="posterDownload" on={settings.posterDownload} action={toggleSetting} label="Téléchargement de l’affiche" />
            <Switch name="posterShare" on={settings.posterShare} action={toggleSetting} label="Partage de l’affiche" />
          </Card>
          <Card title="Tarifs">
            <form action={savePrices}>
              <div className="mt-2 grid grid-cols-3 gap-[10px]">
                <label className={lab}>Stand interne<input className={`${inp} font-bold`} name="standInternal" inputMode="numeric" defaultValue={fcfa(settings.prices.standInternal)} /></label>
                <label className={lab}>Stand externe<input className={`${inp} font-bold`} name="standExternal" inputMode="numeric" defaultValue={fcfa(settings.prices.standExternal)} /></label>
                <label className={lab}>Ticket soirée<input className={`${inp} font-bold`} name="ticket" inputMode="numeric" defaultValue={fcfa(settings.prices.ticket)} /></label>
              </div>
              <div className="mt-3"><Submit>Enregistrer les tarifs</Submit></div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
