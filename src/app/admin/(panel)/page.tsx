/* eslint-disable @next/next/no-img-element */
import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, btnGhost, td, th } from "@/components/admin/bits";
import { Switch } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { getAdminCredentials } from "@/lib/admin-auth";
import { fcfa, siteUrl } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { toggleSetting } from "../actions";

const count = (n: { n: number }[] | undefined) => n?.[0]?.n ?? 0;

export default async function Dashboard() {
  const db = await getDb();
  const s = schema.stands;
  const [settings, published, hidden, sponsors, latest, { passwordChanged }] = await Promise.all([
    getSettings(),
    db.select({ n: sql<number>`count(*)::int` }).from(s).where(eq(s.published, true)),
    db.select({ n: sql<number>`count(*)::int` }).from(s).where(eq(s.published, false)),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.sponsors).where(eq(schema.sponsors.published, true)),
    db.select().from(s).orderBy(desc(s.updatedAt)).limit(6),
    getAdminCredentials(),
  ]);
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date());
  const kpi = "rounded-[16px] bg-white px-[22px] py-5";
  const days = Math.max(0, Math.ceil((Date.parse(settings.eventStart) - Date.now()) / 864e5));
  const sponsorsOnline = settings.sponsorsVisible && count(sponsors) > 0;

  return (
    <>
      <Head title="Tableau de bord" sub={today.charAt(0).toUpperCase() + today.slice(1)}>
        <a href={siteUrl()} target="_blank" rel="noopener noreferrer" className={btnGhost}>Voir le site</a>
        <Link href="/admin/stands#ajouter" className="inline-flex h-11 items-center rounded-[10px] bg-red px-[18px] text-[14px] font-bold text-white hover:text-white">Ajouter un stand</Link>
      </Head>

      {!passwordChanged && (
        <p className="mb-6 mt-0 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-pending-bg px-5 py-4 text-[14px] font-semibold text-pending" role="status">
          Vous utilisez encore le mot de passe initial. Changez-le pour être le seul à avoir accès au dashboard.
          <Link href="/admin/parametres" className="rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-white hover:text-white">Changer mon mot de passe</Link>
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-[16px] bg-red px-[22px] py-5 text-white"><p className="mb-2 mt-0 text-[13px] text-white/75">Stands en ligne</p><p className="m-0 font-serif text-[34px] font-semibold">{count(published)}</p><p className="mb-0 mt-[6px] text-[12px] text-white/75">visibles sur le site</p></div>
        <div className={kpi}><p className="mb-2 mt-0 text-[13px] text-ink-2">Stands masqués</p><p className="m-0 font-serif text-[34px] font-semibold">{count(hidden)}</p><p className="mb-0 mt-[6px] text-[12px] text-ink-2">non visibles</p></div>
        <div className={kpi}><p className="mb-2 mt-0 text-[13px] text-ink-2">Sponsors publiés</p><p className="m-0 font-serif text-[34px] font-semibold">{count(sponsors)}</p><p className="mb-0 mt-[6px] text-[12px] text-ink-2">{sponsorsOnline ? "section visible sur le site" : "section masquée sur le site"}</p></div>
        <div className="rounded-[16px] bg-ink px-[22px] py-5 text-white"><p className="mb-2 mt-0 text-[13px] text-white/70">Ouverture du marché</p><p className="m-0 font-serif text-[34px] font-semibold">{days > 0 ? `J-${days}` : "C'est parti"}</p><p className="mb-0 mt-[6px] text-[12px] text-white/70">16, 17 et 18 décembre 2026</p></div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <div className="mb-[14px] flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-serif text-[20px] font-semibold">Derniers stands modifiés</h2>
            <Link href="/admin/stands" className="text-[13px] font-bold">Tous les stands →</Link>
          </div>
          {latest.length === 0 ? <Empty>Aucun stand pour le moment. Ajoutez le premier stand confirmé.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse">
                <thead><tr><th className={th}>Photo</th><th className={th}>Stand · produit</th><th className={th}>Catégorie</th><th className={th}>Statut</th><th className={th} /></tr></thead>
                <tbody>
                  {latest.map((r) => (
                    <tr key={r.id}>
                      <td className={td}>{r.photoUrl ? <img src={r.photoUrl} alt="" className="h-11 w-11 rounded-[10px] bg-sand object-contain" /> : <span className="block h-11 w-11 rounded-[10px] bg-sand" />}</td>
                      <td className={td}><strong className="block">{r.standName}</strong><span className="text-[13px] text-ink-2">{r.productName}</span></td>
                      <td className={`${td} text-ink-2`}>{r.category}</td>
                      <td className={td}><Badge status={r.published ? "paid" : "hidden"} label={r.published ? "En ligne" : "Masqué"} /></td>
                      <td className={`${td} text-right`}><Link href={`/admin/stands/${r.id}`} className="text-[13px] font-bold">Modifier</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Réglages rapides" sub="Chaque interrupteur s'applique au site immédiatement.">
          <Switch name="sponsorsVisible" on={settings.sponsorsVisible} action={toggleSetting} label="Section Sponsors sur le site" />
          <dl className="m-0 border-t border-[#F1E9E4] pt-3 text-[14px]">
            <div className="flex justify-between gap-3 py-1"><dt className="text-ink-2">Stand interne</dt><dd className="m-0 font-bold">{fcfa(settings.prices.standInternal)} FCFA</dd></div>
            <div className="flex justify-between gap-3 py-1"><dt className="text-ink-2">Stand externe</dt><dd className="m-0 font-bold">{fcfa(settings.prices.standExternal)} FCFA</dd></div>
            <div className="flex justify-between gap-3 py-1"><dt className="text-ink-2">Ticket Christmas Chill</dt><dd className="m-0 font-bold">{fcfa(settings.prices.chillTicket)} FCFA</dd></div>
            <div className="flex justify-between gap-3 py-1"><dt className="text-ink-2">Contacts</dt><dd className="m-0 text-right font-bold">{settings.contacts.map((c) => <span key={c} className="block">{c}</span>)}</dd></div>
          </dl>
          <Link href="/admin/parametres" className="mt-3 inline-block text-[13px] font-bold">Modifier les contacts et les tarifs →</Link>
        </Card>
      </div>
    </>
  );
}
