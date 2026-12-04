import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Head, btnGhost, dateFr } from "@/components/admin/bits";
import StandForm from "@/components/admin/StandForm";
import { Submit } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { siteUrl } from "@/lib/constants";
import { deleteStand, saveStand } from "../../../actions";

export default async function AdminStand({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ajoute?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await getDb();
  const [r] = await db.select().from(schema.stands).where(eq(schema.stands.id, id)).limit(1);
  if (!r) notFound();

  return (
    <>
      <Head title={r.standName} sub={`Ajouté le ${dateFr(r.createdAt)} · modifié le ${dateFr(r.updatedAt)}`}>
        <Link href="/admin/stands" className={btnGhost}>← Tous les stands</Link>
        <a href={`/api/admin/stands/${r.id}/affiche`} target="_blank" className={btnGhost}>Affiche exposant (image)</a>
        {r.published && <a href={`${siteUrl()}/stands/${r.id}`} target="_blank" rel="noopener noreferrer" className={btnGhost}>Voir sa fiche sur le site</a>}
      </Head>
      {sp.ajoute === "1" && <p className="mb-6 mt-0 rounded-[14px] bg-success-bg px-5 py-4 text-[14px] font-bold text-success" role="status">Stand ajouté{r.published ? " et publié sur le site" : " (masqué)"}.</p>}
      <div className="flex flex-col gap-6">
        <Card title="Informations du stand">
          <StandForm
            action={saveStand}
            initial={{
              id: r.id,
              standName: r.standName,
              productName: r.productName,
              category: r.category,
              shortDescription: r.shortDescription,
              exhibitorName: r.exhibitorName,
              photoUrl: r.photoUrl,
              details: r.details,
              phones: r.phones,
              posterUrl: r.posterUrl,
              sort: r.sort,
              published: r.published,
            }}
          />
        </Card>
        <Card title="Supprimer ce stand" sub="Le stand disparaît du site et du dashboard. Pour le cacher temporairement, décochez plutôt « Publié sur le site ».">
          <form action={deleteStand}>
            <input type="hidden" name="id" value={r.id} />
            <Submit className="bg-white text-red border border-solid border-red" confirm={`Supprimer définitivement le stand « ${r.standName} » ?`}>Supprimer le stand</Submit>
          </form>
        </Card>
      </div>
    </>
  );
}
