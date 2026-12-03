/* eslint-disable @next/next/no-img-element */
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Card, Head, btnGhost, dateFr, inp, lab } from "@/components/admin/bits";
import { Submit, UploadField } from "@/components/admin/ui";
import StandKiosk from "@/components/StandKiosk";
import { getDb, schema } from "@/db";
import { CATEGORIES, fcfa, publicName } from "@/lib/constants";
import { replaceStandPhoto, setPhotoStatus, setStandStatus, updateStand } from "../../../actions";

export default async function AdminStand({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await getDb();
  const [r] = await db.select().from(schema.standBookings).where(eq(schema.standBookings.id, id)).limit(1);
  if (!r) notFound();
  const pays = await db.select().from(schema.payments).where(eq(schema.payments.targetId, id));
  const photo = r.photoStatus === "rejected" ? null : (r.photoCutoutUrl ?? r.photoOriginalUrl);
  const ghost = "bg-white text-ink border border-solid border-field";

  return (
    <>
      <Head title={r.standName} sub={`${r.ref} · créé le ${dateFr(r.createdAt)}`}>
        <Link href="/admin/stands" className={btnGhost}>← Retour</Link>
        {r.paidAt && <a href={`/api/admin/stands/${r.id}/affiche`} target="_blank" className={btnGhost}>Télécharger l&apos;affiche exposant</a>}
      </Head>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <Card title="Statut">
            <div className="flex flex-wrap items-center gap-3">
              <Badge status={r.status} />
              <span className="text-[14px] text-ink-2">{fcfa(r.amount)} FCFA · {r.exhibitorType === "internal" ? "Étudiant UCAO-UUC" : "Externe"}{r.paidAt ? ` · payé le ${dateFr(r.paidAt)}` : ""}</span>
              <form action={setStandStatus} className="ml-auto flex gap-2">
                <input type="hidden" name="id" value={r.id} />
                {r.status === "paid" && <><input type="hidden" name="to" value="hidden" /><Submit className={ghost}>Masquer du site</Submit></>}
                {r.status === "hidden" && <><input type="hidden" name="to" value="paid" /><Submit>Réafficher sur le site</Submit></>}
                {r.status === "pending" && <><input type="hidden" name="to" value="cancelled" /><Submit className={ghost} confirm="Annuler ce dossier historique non confirmé ?">Annuler le dossier</Submit></>}
              </form>
            </div>
            {r.status === "pending" && <p className="mb-0 mt-3 text-[13px] text-ink-2">Dossier historique non confirmé : il reste invisible sur le site. Aucun paiement de stand n&apos;est proposé en ligne.</p>}
            {pays.length > 0 && <p className="mb-0 mt-3 text-[13px] text-ink-2">Transactions : {pays.map((p) => `${p.provider} ${p.providerTxId} (${p.status})`).join(" · ")}</p>}
          </Card>

          <Card title="Textes du stand" sub="Corrigez une faute ou un texte inadapté.">
            <form action={updateStand} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input type="hidden" name="id" value={r.id} />
              <label className={lab}>Nom du stand (22 car.)<input className={inp} name="standName" maxLength={22} defaultValue={r.standName} required /></label>
              <label className={lab}>Produit (30 car.)<input className={inp} name="productName" maxLength={30} defaultValue={r.productName} required /></label>
              <label className={lab}>Catégorie<select className={inp} name="category" defaultValue={r.category}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className={`${lab} sm:col-span-2`}>Description (160 car.)<textarea className={`${inp} h-20 py-2`} name="shortDescription" maxLength={160} defaultValue={r.shortDescription} /></label>
              <label className={`${lab} sm:col-span-2`}>Note interne (jamais publiée)<textarea className={`${inp} h-16 py-2`} name="adminNote" maxLength={1000} defaultValue={r.adminNote ?? ""} /></label>
              <div><Submit>Enregistrer</Submit></div>
            </form>
          </Card>

          <Card title="Photo du produit" sub="La photo n'est jamais recadrée. Refusée → le visuel de la catégorie la remplace.">
            <div className="mb-4 flex flex-wrap items-start gap-4">
              <figure className="m-0"><img src={r.photoOriginalUrl} alt="Photo d'origine" className="h-36 w-36 rounded-[10px] border border-line bg-white object-contain" /><figcaption className="mt-1 text-[12px] text-ink-2">Originale</figcaption></figure>
              {r.photoCutoutUrl && <figure className="m-0"><img src={r.photoCutoutUrl} alt="Photo détourée" className="h-36 w-36 rounded-[10px] border border-line bg-sand object-contain" /><figcaption className="mt-1 text-[12px] text-ink-2">Détourée</figcaption></figure>}
              <div className="flex flex-col items-start gap-2">
                <Badge status={r.photoStatus} label={r.photoStatus === "pending" ? "À vérifier" : undefined} />
                <div className="flex flex-wrap gap-2">
                  <form action={setPhotoStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value="approved" /><Submit className="bg-success text-white">Approuver</Submit></form>
                  <form action={setPhotoStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value="rejected" /><Submit className={ghost}>Refuser</Submit></form>
                </div>
              </div>
            </div>
            <form action={replaceStandPhoto} className="flex flex-col gap-3 border-t border-[#F1E9E4] pt-4">
              <input type="hidden" name="id" value={r.id} />
              <UploadField name="url" label="Remplacer la photo" />
              <div><Submit className={ghost}>Utiliser cette photo</Submit></div>
            </form>
          </Card>

          <Card title="Exposant" sub="Données personnelles : visibles uniquement ici.">
            <dl className="m-0 grid grid-cols-[120px_1fr] gap-y-2 text-[14px]">
              <dt className="text-ink-2">Nom</dt><dd className="m-0 font-bold">{r.firstName} {r.lastName}</dd>
              <dt className="text-ink-2">Téléphone</dt><dd className="m-0"><a href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a></dd>
              <dt className="text-ink-2">E-mail</dt><dd className="m-0 break-all"><a href={`mailto:${r.email}`}>{r.email}</a></dd>
              <dt className="text-ink-2">Preuve interne</dt><dd className="m-0 text-ink-2">{r.internalProof || "Méthode à définir"}</dd>
            </dl>
          </Card>
        </div>
        <aside>
          <p className="mb-3 mt-0 text-[12px] font-bold uppercase tracking-[.18em] text-ink-2">Aperçu du stand</p>
          <StandKiosk standName={r.standName} productName={r.productName} category={r.category} exhibitor={publicName(r.firstName, r.lastName)} photoUrl={photo} />
        </aside>
      </div>
    </>
  );
}
