"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Kiosk } from "@/components/site/StandsAlley";
import "./kiosk-preview.css";
import { CATEGORIES } from "@/lib/constants";
import { compressImage } from "@/lib/image-client";
import type { StandFormState } from "@/app/admin/actions";

export type StandValues = {
  id?: string;
  standName: string;
  productName: string;
  category: string;
  shortDescription: string;
  exhibitorName: string;
  photoUrl: string | null;
  details: string;
  phones: string;
  posterUrl: string | null;
  sort: number;
  published: boolean;
};

const EMPTY: StandValues = { standName: "", productName: "", category: "Gastronomie", shortDescription: "", exhibitorName: "", photoUrl: null, details: "", phones: "", posterUrl: null, sort: 0, published: true };
const inp = "h-10 w-full rounded-[8px] border border-field bg-white px-[10px] text-[14px] font-medium text-ink focus:border-red focus:outline-none";
const lab = "flex flex-col gap-[6px] text-[12px] text-ink-2";

function SaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex h-11 items-center rounded-[10px] border-0 bg-red px-5 text-[14px] font-bold text-white disabled:opacity-50">
      {pending ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Ajouter le stand"}
    </button>
  );
}

/**
 * Formulaire d'ajout / de modification d'un stand confirmé, avec l'aperçu du stand en direct.
 * La photo est compressée dans le navigateur (WebP, 1600 px max) puis envoyée à /api/admin/upload.
 */
export default function StandForm({ action, initial }: { action: (prev: StandFormState, fd: FormData) => Promise<StandFormState>; initial?: StandValues }) {
  const [state, formAction] = useActionState(action, null);
  const [v, setV] = useState<StandValues>(initial ?? EMPTY);
  const [upload, setUpload] = useState("");
  const [posterMsg, setPosterMsg] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const posterInput = useRef<HTMLInputElement>(null);
  const editing = Boolean(initial?.id);
  const set = <K extends keyof StandValues>(k: K, value: StandValues[K]) => setV((p) => ({ ...p, [k]: value }));

  /** Compresse (sauf PNG, pour garder la transparence) puis envoie l'image ; renvoie son adresse. */
  async function sendImage(file: File, poster = false): Promise<string> {
    // Affiche : 2200 px max pour garder le texte lisible, toujours compressée. Photo : PNG gardé (transparence).
    const blob = poster ? await compressImage(file, 2200, 0.88) : file.type === "image/png" ? file : await compressImage(file);
    if (blob.size > 5 * 1024 * 1024) throw new Error("Image trop lourde (5 Mo maximum).");
    const fd = new FormData();
    const png = !poster && file.type === "image/png";
    fd.append("file", new File([blob], png ? "image.png" : "image.webp", { type: blob.type || file.type }));
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error || "Envoi impossible.");
    return data.url;
  }

  async function onPoster(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setPosterMsg("Format accepté : JPG, PNG ou WebP.");
    setPosterMsg("Envoi de l'affiche…");
    try {
      set("posterUrl", await sendImage(file, true));
      setPosterMsg("Affiche prête ✓ — pensez à enregistrer.");
    } catch (err) {
      setPosterMsg(err instanceof Error ? err.message : "Envoi impossible.");
    }
    if (posterInput.current) posterInput.current.value = "";
  }

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setUpload("Format accepté : JPG, PNG ou WebP.");
    setUpload("Envoi de la photo…");
    try {
      // Les PNG gardent leur transparence (photo détourée) ; les autres sont convertis en WebP.
      const blob = file.type === "image/png" ? file : await compressImage(file);
      if (blob.size > 5 * 1024 * 1024) throw new Error("Photo trop lourde (5 Mo maximum).");
      const fd = new FormData();
      fd.append("file", new File([blob], file.type === "image/png" ? "photo.png" : "photo.webp", { type: blob.type || file.type }));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Envoi impossible.");
      set("photoUrl", data.url);
      setUpload("Photo prête ✓ — pensez à enregistrer.");
    } catch (err) {
      setUpload(err instanceof Error ? err.message : "Envoi impossible.");
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {v.id && <input type="hidden" name="id" value={v.id} />}
        <input type="hidden" name="photoUrl" value={v.photoUrl ?? ""} />
        <input type="hidden" name="posterUrl" value={v.posterUrl ?? ""} />
        <label className={lab}>Nom du stand (sur le fronton, 22 car.)
          <input className={inp} name="standName" maxLength={22} required value={v.standName} onChange={(e) => set("standName", e.target.value)} placeholder="Les délices de Noël" />
        </label>
        <label className={lab}>Produit phare (30 car.)
          <input className={inp} name="productName" maxLength={30} required value={v.productName} onChange={(e) => set("productName", e.target.value)} placeholder="Coffret de biscuits" />
        </label>
        <label className={lab}>Catégorie
          <select className={inp} name="category" value={v.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className={lab}>Exposant affiché (facultatif, 40 car.)
          <input className={inp} name="exhibitorName" maxLength={40} value={v.exhibitorName} onChange={(e) => set("exhibitorName", e.target.value)} placeholder="Ex. Awa T. ou nom de l'entreprise" />
        </label>
        <label className={`${lab} sm:col-span-2`}>Courte description (160 car.)
          <textarea className={`${inp} h-20 py-2`} name="shortDescription" maxLength={160} value={v.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} placeholder="Ce que le stand propose, en une phrase." />
          <span className="text-right">{v.shortDescription.length} / 160</span>
        </label>

        <div className={`${lab} sm:col-span-2`}>
          <span>Photo du produit (affichée en entier, jamais recadrée)</span>
          <div className="flex flex-wrap items-center gap-3">
            {v.photoUrl ? <img src={v.photoUrl} alt="" className="h-16 w-16 rounded-[10px] border border-line bg-white object-contain" /> : <span className="flex h-16 w-16 items-center justify-center rounded-[10px] border border-dashed border-field text-[11px]">Aucune</span>}
            <label className="inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink focus-within:border-red">
              {v.photoUrl ? "Changer la photo" : "Choisir une photo"}
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="sr-only" />
            </label>
            {v.photoUrl && <button type="button" onClick={() => { set("photoUrl", null); setUpload("Photo retirée — pensez à enregistrer."); }} className="border-0 bg-transparent text-[13px] font-bold text-ink-2 underline">Retirer</button>}
          </div>
          {upload && <span role="status" className="text-[12px] font-bold text-ink">{upload}</span>}
          <span>JPG, PNG ou WebP, 5 Mo max. Une photo détourée en PNG (fond transparent) rend le mieux. Sans photo, le visuel de la catégorie s&apos;affiche.</span>
        </div>

        <p className="mb-0 mt-3 border-t border-[#F1E9E4] pt-4 text-[12px] font-bold uppercase tracking-[.14em] text-ink-2 sm:col-span-2">Fiche détaillée (page du stand)</p>
        <label className={`${lab} sm:col-span-2`}>Présentation détaillée (facultatif, 1200 car.)
          <textarea className={`${inp} h-32 py-2`} name="details" maxLength={1200} value={v.details} onChange={(e) => set("details", e.target.value)} placeholder="Les produits, les prix indicatifs, ce qui rend le stand unique… Une ligne vide sépare les paragraphes." />
          <span className="text-right">{v.details.length} / 1200</span>
        </label>
        <label className={`${lab} sm:col-span-2`}>Numéros de l&apos;exposant affichés sur sa fiche (facultatif)
          <input className={inp} name="phones" maxLength={80} value={v.phones} onChange={(e) => set("phones", e.target.value)} placeholder="Ex. 01 28 21 21 60 / 01 97 00 00 00" inputMode="tel" />
          <span>Uniquement avec l&apos;accord de l&apos;exposant. Séparez plusieurs numéros par « / ».</span>
        </label>
        <div className={`${lab} sm:col-span-2`}>
          <span>Affiche complète de l&apos;exposant (facultatif, affichée en entier sur sa fiche)</span>
          <div className="flex flex-wrap items-center gap-3">
            {v.posterUrl ? <img src={v.posterUrl} alt="" className="h-20 w-16 rounded-[8px] border border-line bg-white object-contain" /> : <span className="flex h-20 w-16 items-center justify-center rounded-[8px] border border-dashed border-field text-[11px]">Aucune</span>}
            <label className="inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-solid border-field bg-white px-4 text-[14px] font-bold text-ink focus-within:border-red">
              {v.posterUrl ? "Changer l'affiche" : "Choisir l'affiche"}
              <input ref={posterInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPoster} className="sr-only" />
            </label>
            {v.posterUrl && <button type="button" onClick={() => { set("posterUrl", null); setPosterMsg("Affiche retirée — pensez à enregistrer."); }} className="border-0 bg-transparent text-[13px] font-bold text-ink-2 underline">Retirer</button>}
          </div>
          {posterMsg && <span role="status" className="text-[12px] font-bold text-ink">{posterMsg}</span>}
        </div>

        <label className={lab}>Ordre d&apos;affichage (0 = en premier)
          <input className={inp} name="sort" type="number" min={0} max={9999} value={v.sort} onChange={(e) => set("sort", Number(e.target.value) || 0)} />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-[14px] font-semibold text-ink">
          <input type="checkbox" name="published" checked={v.published} onChange={(e) => set("published", e.target.checked)} className="h-[18px] w-[18px] accent-red" />
          Publié sur le site
        </label>

        {state?.error && <p className="m-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red sm:col-span-2" role="alert">{state.error}</p>}
        {state?.ok && <p className="m-0 rounded-[10px] bg-success-bg px-4 py-3 text-[14px] font-bold text-success sm:col-span-2" role="status">Stand enregistré.</p>}
        <div className="sm:col-span-2"><SaveButton editing={editing} /></div>
      </form>

      <aside>
        <p className="mb-3 mt-0 text-[12px] font-bold uppercase tracking-[.18em] text-ink-2">Aperçu sur le site</p>
        <div className="kp"><Kiosk i={0} s={{ id: "apercu", standName: v.standName.trim() || "Nom du stand", productName: v.productName.trim() || "Produit phare", category: v.category, shortDescription: "", exhibitorName: v.exhibitorName, photoUrl: v.photoUrl || null }} /></div>
        {!v.published && <p className="mb-0 mt-3 text-[13px] font-bold text-pending">Ce stand est masqué : il n&apos;apparaît pas sur le site.</p>}
      </aside>
    </div>
  );
}
