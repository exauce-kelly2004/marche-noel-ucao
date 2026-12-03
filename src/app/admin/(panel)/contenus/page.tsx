import { asc } from "drizzle-orm";
import { Card, Head, inp, lab } from "@/components/admin/bits";
import { Submit, UploadField } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import type { FaqItem } from "@/db/schema";
import { CONTENT_DEFAULTS, getContent, type ContentKey } from "@/lib/data";
import { deleteRow, saveContent, saveFaq, savePoster } from "../../actions";

const LABELS: Record<ContentKey, string> = {
  "hero.kicker": "Hero — ligne du haut",
  "hero.subtitle": "Hero — phrase d'accroche",
  "hero.slide1": "Hero — texte « On achète »",
  "hero.slide2": "Hero — texte « On joue »",
  "hero.slide3": "Hero — texte « On fête » ({prix} = prix du ticket)",
  "intro.title": "Section « Bienvenue » — titre",
  "intro.text": "Section « Bienvenue » — texte",
  "sponsors.text": "Section sponsors — texte",
  "footer.tagline": "Pied de page — accroche",
};

function FaqForm({ f }: { f?: FaqItem }) {
  return (
    <form action={saveFaq} className="grid grid-cols-1 gap-3 border-t border-[#F1E9E4] py-4 sm:grid-cols-[1fr_90px]">
      <input type="hidden" name="id" value={f?.id ?? ""} />
      <label className={lab}>Question<input className={inp} name="question" maxLength={200} defaultValue={f?.question} required /></label>
      <label className={lab}>Ordre<input className={inp} name="sort" type="number" min={0} defaultValue={f?.sort ?? 0} /></label>
      <label className={`${lab} sm:col-span-2`}>Réponse<textarea className={`${inp} h-20 py-2`} name="answer" maxLength={1000} defaultValue={f?.answer} required /></label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <label className="flex items-center gap-2 text-[14px] font-semibold"><input type="checkbox" name="published" defaultChecked={f?.published ?? true} className="h-[18px] w-[18px] accent-red" />Publiée</label>
        <Submit>{f ? "Enregistrer" : "Ajouter la question"}</Submit>
        {f && <button type="submit" formAction={deleteRow.bind(null, "faq_item")} className="h-10 rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink-2">Supprimer</button>}
      </div>
    </form>
  );
}

export default async function AdminContent() {
  const db = await getDb();
  const [[poster], faq, content] = await Promise.all([
    db.select().from(schema.eventPoster).limit(1),
    db.select().from(schema.faqItems).orderBy(asc(schema.faqItems.sort)),
    getContent(),
  ]);
  return (
    <>
      <Head title="Affiche & contenus" />
      <div className="flex flex-col gap-6">
        <Card title="Affiche officielle" sub="Une seule affiche. La section n'apparaît sur l'accueil que si l'affiche est publiée. Les boutons Télécharger / Partager s'activent dans les réglages rapides.">
          <form action={savePoster} className="flex flex-col gap-4">
            <UploadField name="imageUrl" label="Image de l'affiche (JPG, PNG ou WebP)" initial={poster?.imageUrl} />
            <UploadField name="pdfUrl" label="Version PDF à télécharger (facultatif)" initial={poster?.pdfUrl ?? ""} accept="application/pdf" compress={false} />
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[14px] font-semibold"><input type="checkbox" name="published" defaultChecked={poster?.published ?? false} className="h-[18px] w-[18px] accent-red" />Publiée sur le site</label>
              <Submit>Enregistrer l&apos;affiche</Submit>
              {poster && <><input type="hidden" name="id" value={poster.id} /><button type="submit" formAction={deleteRow.bind(null, "event_poster")} className="h-10 rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink-2">Retirer l&apos;affiche</button></>}
            </div>
          </form>
        </Card>

        <Card title="Questions fréquentes">
          {faq.map((f) => <FaqForm key={f.id} f={f} />)}
          <details className="border-t border-[#F1E9E4] pt-3">
            <summary className="cursor-pointer text-[14px] font-bold text-red">+ Ajouter une question</summary>
            <FaqForm />
          </details>
        </Card>

        <Card title="Textes du site" sub="Laissez un champ vide pour revenir au texte d'origine. Le titre « Le Marché de Noël » du hero n'est pas modifiable.">
          <form action={saveContent} className="grid grid-cols-1 gap-3">
            {(Object.keys(CONTENT_DEFAULTS) as ContentKey[]).map((k) => (
              <label key={k} className={lab}>{LABELS[k]}
                <textarea className={`${inp} h-16 py-2`} name={k} maxLength={600} defaultValue={content[k] === CONTENT_DEFAULTS[k] ? "" : content[k]} placeholder={CONTENT_DEFAULTS[k]} />
              </label>
            ))}
            <div><Submit>Enregistrer les textes</Submit></div>
          </form>
        </Card>
      </div>
    </>
  );
}
