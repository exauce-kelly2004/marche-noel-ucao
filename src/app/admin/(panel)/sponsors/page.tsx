import { asc } from "drizzle-orm";
import { Badge, Card, Empty, Head, inp, lab } from "@/components/admin/bits";
import { Submit, UploadField } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import type { Sponsor } from "@/db/schema";
import { deleteRow, saveSponsor } from "../../actions";

function SponsorForm({ s }: { s?: Sponsor }) {
  return (
    <form action={saveSponsor} className="grid grid-cols-1 gap-3 py-2 sm:grid-cols-2">
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <label className={lab}>Nom<input className={inp} name="name" maxLength={80} defaultValue={s?.name} required /></label>
      <label className={lab}>Niveau<select className={inp} name="tier" defaultValue={s?.tier ?? "official"}><option value="main">Sponsor principal</option><option value="official">Sponsor officiel</option></select></label>
      <label className={lab}>Site web (https://…)<input className={inp} name="website" type="url" maxLength={300} defaultValue={s?.website} placeholder="https://" /></label>
      <label className={lab}>Ordre d&apos;affichage<input className={inp} name="sort" type="number" min={0} defaultValue={s?.sort ?? 0} /></label>
      <label className={`${lab} sm:col-span-2`}>Présentation / message (sponsor principal)<textarea className={`${inp} h-20 py-2`} name="blurb" maxLength={600} defaultValue={s?.blurb} /></label>
      <div className="sm:col-span-2"><UploadField name="logoUrl" label="Logo (PNG transparent de préférence)" initial={s?.logoUrl} /></div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <label className="flex items-center gap-2 text-[14px] font-semibold"><input type="checkbox" name="published" defaultChecked={s?.published ?? false} className="h-[18px] w-[18px] accent-red" />Publié sur le site</label>
        <Submit>{s ? "Enregistrer" : "Ajouter le sponsor"}</Submit>
        {s && <button type="submit" formAction={deleteRow.bind(null, "sponsor")} className="h-10 rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink-2">Supprimer</button>}
      </div>
    </form>
  );
}

export default async function AdminSponsors() {
  const db = await getDb();
  const list = await db.select().from(schema.sponsors).orderBy(asc(schema.sponsors.tier), asc(schema.sponsors.sort));
  return (
    <>
      <Head title="Sponsors" sub="Un sponsor principal (en grand) et des sponsors officiels. Rien n'apparaît tant que rien n'est publié." />
      <div className="flex flex-col gap-6">
        {list.length === 0 && <Card><Empty>Aucun sponsor : les blocs « Présenté par » et « Nos sponsors » sont masqués sur le site.</Empty></Card>}
        {list.map((s) => (
          <Card key={s.id}>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h2 className="m-0 font-serif text-[19px] font-semibold tracking-[-.01em]">{s.name}</h2>
              <Badge status="x" label={s.tier === "main" ? "Principal" : "Officiel"} />
              <Badge status={s.published ? "paid" : "hidden"} label={s.published ? "Publié" : "Brouillon"} />
            </div>
            <SponsorForm s={s} />
          </Card>
        ))}
        <Card title="Ajouter un sponsor"><SponsorForm /></Card>
      </div>
    </>
  );
}
