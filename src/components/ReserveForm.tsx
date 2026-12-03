"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import StandKiosk from "@/components/StandKiosk";
import { createStandBooking } from "@/app/actions";
import { CATEGORIES, fcfa, publicName, type Category } from "@/lib/constants";
import { compressImage, removeBackground, uploadImages } from "@/lib/image-client";
import { fieldErrors, standStep1Schema, standStep2Schema } from "@/lib/validation";

const LABELS = ["1 · Qui êtes-vous", "2 · Stand et produit", "3 · Paiement"];
const SAMPLE = "/images/exemple-produit-photo.webp";

type Photo = { preview: string; original: Blob; cutout: Blob | null; state: "working" | "ready" };

export default function ReserveForm({ internal, external, initialExternal }: { internal: number; external: number; initialExternal: boolean }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    exhibitorType: (initialExternal ? "external" : "internal") as "internal" | "external",
    firstName: "", lastName: "", phone: "", email: "",
    standName: "", productName: "", category: "Gastronomie" as Category, shortDescription: "",
  });
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState("");
  const [busy, setBusy] = useState(false);
  const job = useRef(0);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };
  const ext = f.exhibitorType === "external";
  const price = ext ? external : internal;

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setErrors((x) => ({ ...x, photoOriginalUrl: "Format accepté : JPG, PNG ou WebP." }));
    if (file.size > 5 * 1024 * 1024) return setErrors((x) => ({ ...x, photoOriginalUrl: "Photo trop lourde : 5 Mo maximum." }));
    setErrors((x) => ({ ...x, photoOriginalUrl: "" }));
    const id = ++job.current;
    try {
      const original = await compressImage(file);
      if (id !== job.current) return;
      setPhoto({ preview: URL.createObjectURL(original), original, cutout: null, state: "working" });
      // Détourage en tâche de fond ; l'aperçu passe à la version détourée dès qu'elle est prête.
      const cut = await removeBackground(original);
      if (id !== job.current) return;
      setPhoto(cut ? { preview: URL.createObjectURL(cut), original, cutout: cut, state: "ready" } : { preview: URL.createObjectURL(original), original, cutout: null, state: "ready" });
    } catch {
      setErrors((x) => ({ ...x, photoOriginalUrl: "Impossible de lire cette image. Essayez-en une autre." }));
    }
  }

  function validate(s: number): boolean {
    let errs: Record<string, string> = {};
    if (s === 0) {
      const r = standStep1Schema.safeParse(f);
      if (!r.success) errs = fieldErrors(r.error);
    } else if (s === 1) {
      const r = standStep2Schema.safeParse({ ...f, photoOriginalUrl: photo ? "ok" : "", photoCutoutUrl: null });
      if (!r.success) errs = fieldErrors(r.error);
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  const goto = (i: number) => {
    // On ne saute jamais une étape incomplète.
    for (let s = 0; s < i; s++) if (!validate(s)) return setStep(s);
    setStep(i);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  async function submit() {
    setGlobal("");
    if (!validate(0)) return setStep(0);
    if (!validate(1)) return setStep(1);
    if (!accept) return setErrors({ acceptRules: "Vous devez accepter le règlement des exposants." });
    if (!photo) return;
    setBusy(true);
    try {
      const up = await uploadImages(photo.original, photo.cutout);
      const res = await createStandBooking({ ...f, photoOriginalUrl: up.url, photoCutoutUrl: up.cutoutUrl, acceptRules: true });
      if (res.ok) {
        window.location.assign(res.url);
        return;
      }
      setGlobal(res.error);
      if (res.fields) setErrors(res.fields);
    } catch (e) {
      setGlobal(e instanceof Error ? e.message : "Une erreur est survenue.");
    }
    setBusy(false);
  }

  const err = (k: string) => (errors[k] ? <span className="err" role="alert">{errors[k]}</span> : null);
  const owner = f.firstName.trim() ? publicName(f.firstName, f.lastName) : "[Votre nom]";
  const profileBtn = (on: boolean) => `rounded-[14px] border-2 border-solid bg-white p-5 text-left transition-colors ${on ? "border-red" : "border-line"}`;

  return (
    <div className="wrap grid max-w-[1240px] grid-cols-1 items-start gap-10 pb-[72px] pt-10 lg:grid-cols-[7fr_5fr] lg:gap-14 lg:pb-[104px] lg:pt-14">
      <div ref={top} className="scroll-mt-28 rounded-[20px] bg-white px-5 py-8 lg:px-11 lg:py-10">
        <div className="mb-9 grid grid-cols-3 gap-[10px]">
          {LABELS.map((l, i) => (
            <button key={l} type="button" onClick={() => goto(i)} aria-current={i === step ? "step" : undefined} className="border-0 bg-transparent p-0 text-left">
              <span className={`mb-[10px] block h-1 rounded ${i <= step ? "bg-red" : "bg-line"}`} />
              <span className={`text-[11px] font-bold uppercase tracking-[.14em] lg:text-[12px] ${i === step ? "text-red" : "text-ink-2"}`}>{l}</span>
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="reveal">
            <h2 className="mb-6 mt-0 font-serif text-[28px] font-medium lg:text-[34px]">Qui êtes-vous ?</h2>
            <div role="radiogroup" aria-label="Votre profil" className="mb-6 grid grid-cols-2 gap-[14px]">
              <button type="button" role="radio" aria-checked={!ext} onClick={() => set("exhibitorType", "internal")} className={profileBtn(!ext)}>
                <span className="block text-[15px] font-bold text-ink">Étudiant UCAO-UUC</span>
                <span className="font-serif text-[24px] text-red lg:text-[28px]">{fcfa(internal)} F</span>
              </button>
              <button type="button" role="radio" aria-checked={ext} onClick={() => set("exhibitorType", "external")} className={profileBtn(ext)}>
                <span className="block text-[15px] font-bold text-ink">Externe</span>
                <span className="font-serif text-[24px] text-red lg:text-[28px]">{fcfa(external)} F</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="label">Prénom<input className="field" type="text" autoComplete="given-name" value={f.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Votre prénom" />{err("firstName")}</label>
              <label className="label">Nom<input className="field" type="text" autoComplete="family-name" value={f.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Votre nom" />{err("lastName")}</label>
              <label className="label">Téléphone<input className="field" type="tel" autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+229 01 00 00 00 00" />{err("phone")}</label>
              <label className="label">E-mail<input className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="nom@exemple.com" />{err("email")}</label>
            </div>
            <p className="mb-0 mt-[14px] text-[13px] text-ink-2">La vérification du statut d&apos;étudiant UCAO-UUC sera précisée ici (méthode à définir).</p>
          </div>
        )}

        {step === 1 && (
          <div className="reveal">
            <h2 className="mb-6 mt-0 font-serif text-[28px] font-medium lg:text-[34px]">Votre stand et votre produit</h2>
            <div className="mb-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="label">Nom du stand (affiché sur le fronton)<input className="field" type="text" maxLength={22} value={f.standName} onChange={(e) => set("standName", e.target.value)} placeholder="Les délices de Noël" />{err("standName")}</label>
              <label className="label">Nom du produit phare<input className="field" type="text" maxLength={30} value={f.productName} onChange={(e) => set("productName", e.target.value)} placeholder="Coffret de biscuits" />{err("productName")}</label>
            </div>
            <p className="mb-2 mt-0 text-[14px] font-bold">Photo du produit (placée dans le cadre du stand)</p>
            <label className="relative mb-2 flex cursor-pointer items-center gap-[18px] rounded-[14px] border-2 border-dashed border-[#E3C9C4] bg-white p-[18px] focus-within:border-red">
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhoto} className="absolute h-px w-px opacity-0" />
              <img src={photo?.preview ?? SAMPLE} alt="Aperçu du produit" className={`h-20 w-20 flex-none rounded-[10px] bg-sand object-contain ${photo ? "" : "opacity-40"}`} />
              <span>
                <span className="block text-[16px] font-bold text-red">{photo ? "Changer de photo" : "Choisir une photo"}</span>
                <span className="text-[13px] text-ink-2">
                  {photo?.state === "working" ? "Détourage automatique en cours… vous pouvez continuer." : photo ? (photo.cutout ? "Photo détourée ✓" : "Photo prête ✓") : "JPG, PNG ou WebP · 5 Mo max · produit bien éclairé, fond simple"}
                </span>
              </span>
            </label>
            {err("photoOriginalUrl")}
            <div className="mb-[18px] mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-2"><span>✓ Produit centré, net, lumière du jour</span><span>✗ Photo floue, sombre ou encombrée</span></div>
            <label className="label mb-4">Catégorie
              <select className="field" value={f.category} onChange={(e) => set("category", e.target.value as Category)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="label">Courte description
              <textarea className="field" maxLength={160} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} placeholder="Ce que vous vendez, en une phrase." />
              <span className="text-right text-[12px] font-medium text-ink-2">{f.shortDescription.length} / 160</span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="reveal">
            <h2 className="mb-6 mt-0 font-serif text-[28px] font-medium lg:text-[34px]">Récapitulatif et paiement</h2>
            <dl className="mb-6 mt-0 grid grid-cols-[110px_1fr] gap-y-3 border-y border-line py-5 text-[15px] sm:grid-cols-[180px_1fr]">
              {[["Exposant", `${f.firstName} ${f.lastName}`], ["Stand", f.standName], ["Produit", f.productName], ["Profil", ext ? "Externe" : "Étudiant UCAO-UUC"], ["Durée", "3 jours · 16 au 18 décembre"]].map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-ink-2">{k}</dt><dd className="m-0 font-bold">{v}</dd></div>
              ))}
            </dl>
            <label className="mb-2 flex items-start gap-3 text-[14px]">
              <input type="checkbox" checked={accept} onChange={(e) => { setAccept(e.target.checked); setErrors({}); }} className="mt-[3px] h-[18px] w-[18px] accent-red" />
              J&apos;accepte le règlement des exposants du Marché de Noël.
            </label>
            {err("acceptRules")}
            <div className="mb-5 mt-6 flex items-baseline justify-between"><span className="font-bold">Total</span><span className="font-serif text-[36px] text-red lg:text-[44px]">{fcfa(price)} FCFA</span></div>
            <p className="m-0 text-[13px] text-ink-2">Votre stand est publié automatiquement dès que le paiement est confirmé. Sans paiement, la demande reste en attente et n&apos;apparaît pas sur le site.</p>
          </div>
        )}

        {global && <p className="mb-0 mt-5 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red" role="alert">{global}</p>}

        <div className="mt-8 flex justify-between gap-3 border-t border-line pt-6">
          <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || busy} className="h-[54px] rounded-full border border-solid border-field bg-white px-[22px] text-[15px] font-bold text-ink disabled:opacity-40">← Retour</button>
          {step < 2 ? (
            <button type="button" onClick={() => validate(step) && goto(step + 1)} className="btn btn-red h-[54px] rounded-full border-0 px-7 text-[15px] font-bold">Continuer →</button>
          ) : (
            <button type="button" onClick={submit} disabled={busy} className="btn btn-red h-[54px] rounded-full border-0 px-7 text-[15px] font-bold disabled:opacity-60">{busy ? "Envoi en cours…" : "Payer en ligne →"}</button>
          )}
        </div>
      </div>

      <aside className="lg:sticky lg:top-[100px]">
        <p className="mb-[14px] mt-0 text-[12px] font-bold uppercase tracking-[.18em] text-ink-2">Votre stand, en direct</p>
        <div className="mx-auto max-w-[420px] lg:max-w-none">
          <StandKiosk standName={f.standName.trim() || "Votre stand"} productName={f.productName.trim() || "Votre produit"} category={f.category} exhibitor={owner} photoUrl={photo?.preview ?? SAMPLE} />
        </div>
        <p className="mb-0 mt-[18px] text-[13px] text-ink-2">C&apos;est exactement ainsi que votre stand apparaîtra sur le site après le paiement. La photo est détourée automatiquement et n&apos;est jamais coupée.</p>
      </aside>
    </div>
  );
}
