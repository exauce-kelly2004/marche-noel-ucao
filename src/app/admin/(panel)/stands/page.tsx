/* eslint-disable @next/next/no-img-element */
import { and, desc, eq, type SQL } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, btnGhost, dateFr, inp, td, th } from "@/components/admin/bits";
import { getDb, schema } from "@/db";
import { CATEGORIES, fcfa } from "@/lib/constants";

type SP = { statut?: string; profil?: string; cat?: string };

export default async function AdminStands({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const s = schema.standBookings;
  const where: SQL[] = [];
  if (["pending", "paid", "hidden", "cancelled"].includes(sp.statut ?? "")) where.push(eq(s.status, sp.statut as "paid"));
  if (sp.profil === "internal" || sp.profil === "external") where.push(eq(s.exhibitorType, sp.profil));
  if (CATEGORIES.includes(sp.cat as never)) where.push(eq(s.category, sp.cat as "Autre"));
  const db = await getDb();
  const rows = await db.select().from(s).where(where.length ? and(...where) : undefined).orderBy(desc(s.createdAt));
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <Head title="Stands" sub={`${rows.length} dossier${rows.length > 1 ? "s" : ""} enregistré${rows.length > 1 ? "s" : ""} · réservations en ligne désactivées`}>
        <a href={`/api/admin/stands/export${qs ? `?${qs}` : ""}`} className={btnGhost}>Exporter en CSV</a>
      </Head>
      <Card>
        <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">Statut
            <select name="statut" defaultValue={sp.statut ?? ""} className={inp}><option value="">Tous</option><option value="paid">Payé · publié</option><option value="pending">En attente</option><option value="hidden">Masqué</option><option value="cancelled">Annulé</option></select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">Profil
            <select name="profil" defaultValue={sp.profil ?? ""} className={inp}><option value="">Tous</option><option value="internal">Étudiant UCAO-UUC</option><option value="external">Externe</option></select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">Catégorie
            <select name="cat" defaultValue={sp.cat ?? ""} className={inp}><option value="">Toutes</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <button type="submit" className="h-10 rounded-[10px] border-0 bg-ink px-4 text-[14px] font-bold text-white">Filtrer</button>
        </form>
        {rows.length === 0 ? <Empty>Aucun dossier ne correspond.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead><tr><th className={th}>Photo</th><th className={th}>Réf.</th><th className={th}>Stand · produit</th><th className={th}>Exposant</th><th className={th}>Profil</th><th className={th}>Montant</th><th className={th}>Statut</th><th className={th}>Créé le</th><th className={th} /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className={td}><img src={r.photoCutoutUrl ?? r.photoOriginalUrl} alt="" className="h-11 w-11 rounded-[10px] bg-sand object-contain" /></td>
                    <td className={`${td} whitespace-nowrap text-[13px] text-ink-2`}>{r.ref}</td>
                    <td className={td}><strong className="block">{r.standName}</strong><span className="text-[13px] text-ink-2">{r.productName} · {r.category}</span></td>
                    <td className={td}>{r.firstName} {r.lastName}<span className="block text-[13px] text-ink-2">{r.phone}</span></td>
                    <td className={`${td} text-ink-2`}>{r.exhibitorType === "internal" ? "Interne" : "Externe"}</td>
                    <td className={`${td} whitespace-nowrap`}>{fcfa(r.amount)} F</td>
                    <td className={td}><Badge status={r.status} />{r.photoStatus === "pending" && r.status === "paid" && <span className="mt-1 block text-[11px] font-bold text-pending">Photo à vérifier</span>}</td>
                    <td className={`${td} whitespace-nowrap text-[13px] text-ink-2`}>{dateFr(r.createdAt)}</td>
                    <td className={`${td} text-right`}><Link href={`/admin/stands/${r.id}`} className="text-[13px] font-bold">Voir</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
