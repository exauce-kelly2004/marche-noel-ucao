import { asc } from "drizzle-orm";
import { Card, Empty, Head, inp, lab } from "@/components/admin/bits";
import { Submit } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import type { ProgramItem } from "@/db/schema";
import { DAYS, PROGRAM_TYPES } from "@/lib/constants";
import { deleteRow, saveProgramItem } from "../../actions";

function ItemForm({ item, day }: { item?: ProgramItem; day: string }) {
  return (
    <form action={saveProgramItem} className="grid grid-cols-2 gap-3 border-t border-[#F1E9E4] py-4 lg:grid-cols-[90px_90px_1fr_150px_80px]">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <input type="hidden" name="day" value={day} />
      <label className={lab}>Début<input className={inp} type="time" name="startTime" defaultValue={item?.startTime} required /></label>
      <label className={lab}>Fin<input className={inp} type="time" name="endTime" defaultValue={item?.endTime ?? ""} /></label>
      <label className={`${lab} col-span-2 lg:col-span-1`}>Activité<input className={inp} name="title" maxLength={120} defaultValue={item?.title} required /></label>
      <label className={lab}>Type<select className={inp} name="type" defaultValue={item?.type ?? "animation"}>{Object.entries(PROGRAM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className={lab}>Ordre<input className={inp} type="number" name="sort" min={0} defaultValue={item?.sort ?? 0} /></label>
      <label className={`${lab} col-span-2 lg:col-span-3`}>Description<input className={inp} name="description" maxLength={300} defaultValue={item?.description} /></label>
      <label className={`${lab} col-span-2`}>Lieu<input className={inp} name="place" maxLength={120} defaultValue={item?.place} /></label>
      <div className="col-span-2 flex flex-wrap items-center gap-3 lg:col-span-5">
        <label className="flex items-center gap-2 text-[14px] font-semibold"><input type="checkbox" name="published" defaultChecked={item?.published ?? false} className="h-[18px] w-[18px] accent-red" />Publié sur le site</label>
        <Submit>{item ? "Enregistrer" : "Ajouter l'activité"}</Submit>
        {item && <button type="submit" formAction={deleteRow.bind(null, "program_item")} className="h-10 rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink-2">Supprimer</button>}
      </div>
    </form>
  );
}

export default async function AdminProgram() {
  const db = await getDb();
  const p = schema.programItems;
  const items = await db.select().from(p).orderBy(asc(p.day), asc(p.sort), asc(p.startTime));
  return (
    <>
      <Head title="Programme" sub="Seules les activités publiées apparaissent sur le site (si « Programme visible » est activé)." />
      <div className="flex flex-col gap-6">
        {DAYS.map((d) => {
          const rows = items.filter((i) => i.day === d.key);
          return (
            <Card key={d.key} title={d.label}>
              {rows.length === 0 && <Empty>Aucune activité : le site affiche « Programme bientôt dévoilé ».</Empty>}
              {rows.map((r) => <ItemForm key={r.id} item={r} day={d.key} />)}
              <details className="border-t border-[#F1E9E4] pt-3">
                <summary className="cursor-pointer text-[14px] font-bold text-red">+ Ajouter une activité</summary>
                <ItemForm day={d.key} />
              </details>
            </Card>
          );
        })}
      </div>
    </>
  );
}
