/* eslint-disable @next/next/no-img-element */
import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Head, btnGhost, dateFr, td, th } from "@/components/admin/bits";
import StandForm from "@/components/admin/StandForm";
import { Submit } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { siteUrl } from "@/lib/constants";
import { saveStand, toggleStandPublished } from "../../actions";

export default async function AdminStands() {
  const db = await getDb();
  const s = schema.stands;
  const rows = await db.select().from(s).orderBy(asc(s.sort), desc(s.createdAt));
  const online = rows.filter((r) => r.published).length;
  const ghost = "bg-white text-ink border border-solid border-field !h-8 !px-3 !text-[13px]";

  return (
    <>
      <Head title="Stands confirmés" sub={`${rows.length} stand${rows.length > 1 ? "s" : ""} · ${online} en ligne`}>
        <a href={`${siteUrl()}/stands`} target="_blank" rel="noopener noreferrer" className={btnGhost}>Voir la page publique</a>
      </Head>
      <div className="flex flex-col gap-6">
        <Card>
          {rows.length === 0 ? <Empty>Aucun stand pour le moment. Ajoutez le premier stand confirmé ci-dessous.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead><tr><th className={th}>Photo</th><th className={th}>Stand · produit</th><th className={th}>Catégorie</th><th className={th}>Exposant</th><th className={th}>Ordre</th><th className={th}>Statut</th><th className={th}>Modifié</th><th className={th} /></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className={td}>{r.photoUrl ? <img src={r.photoUrl} alt="" className="h-11 w-11 rounded-[10px] bg-sand object-contain" /> : <span className="block h-11 w-11 rounded-[10px] bg-sand" />}</td>
                      <td className={td}><strong className="block">{r.standName}</strong><span className="text-[13px] text-ink-2">{r.productName}</span></td>
                      <td className={`${td} text-ink-2`}>{r.category}</td>
                      <td className={`${td} text-ink-2`}>{r.exhibitorName || "—"}</td>
                      <td className={`${td} text-ink-2`}>{r.sort}</td>
                      <td className={td}><Badge status={r.published ? "paid" : "hidden"} label={r.published ? "En ligne" : "Masqué"} /></td>
                      <td className={`${td} whitespace-nowrap text-[13px] text-ink-2`}>{dateFr(r.updatedAt)}</td>
                      <td className={`${td} text-right`}>
                        <div className="flex items-center justify-end gap-2">
                          <form action={toggleStandPublished}><input type="hidden" name="id" value={r.id} /><Submit className={ghost}>{r.published ? "Masquer" : "Publier"}</Submit></form>
                          <Link href={`/admin/stands/${r.id}`} className="text-[13px] font-bold">Modifier</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <section id="ajouter" className="scroll-mt-6">
          <Card title="Ajouter un stand confirmé" sub="Le stand apparaît sur le site dès l'enregistrement s'il est coché « Publié ».">
            <StandForm action={saveStand} />
          </Card>
        </section>
      </div>
    </>
  );
}
