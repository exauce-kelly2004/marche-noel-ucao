"use client";

import { useState } from "react";
import { createTicketOrder } from "@/app/actions";
import { SampleQr } from "@/components/HomeWidgets";
import { fcfa } from "@/lib/constants";
import { fieldErrors, ticketOrderSchema } from "@/lib/validation";

export default function TicketForm({ price, max, initialQty, initialName }: { price: number; max: number; initialQty: number; initialName: string }) {
  const [qty, setQty] = useState(Math.min(max, Math.max(1, initialQty)));
  const [buyer, setBuyer] = useState(initialName);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [holders, setHolders] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setGlobal("");
    const payload = { buyerName: buyer, phone, email, quantity: qty, holderNames: Array.from({ length: qty }, (_, i) => holders[i] ?? "") };
    const parsed = ticketOrderSchema.safeParse(payload);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      const res = await createTicketOrder(payload);
      if (res.ok) return window.location.assign(res.url);
      setGlobal(res.error);
      if (res.fields) setErrors(res.fields);
    } catch {
      setGlobal("Une erreur est survenue. Réessayez dans un instant.");
    }
    setBusy(false);
  }

  const err = (k: string) => (errors[k] ? <span className="err" role="alert">{errors[k]}</span> : null);
  const step = "mt-0 text-[12px] font-bold uppercase tracking-[.18em] text-red";

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
      <div className="flex flex-col gap-10">
        <div>
          <p className={`${step} mb-1`}>1 · Nombre de tickets</p>
          <div className="mt-[14px] flex flex-wrap items-center gap-5">
            <div className="flex h-14 items-center rounded-full border border-field">
              <button type="button" aria-label="Retirer un ticket" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-14 w-14 border-0 bg-transparent text-[22px] text-ink">−</button>
              <span className="min-w-10 text-center font-serif text-[26px]" aria-live="polite">{qty}</span>
              <button type="button" aria-label="Ajouter un ticket" onClick={() => setQty((q) => Math.min(max, q + 1))} className="h-14 w-14 border-0 bg-transparent text-[22px] text-ink">+</button>
            </div>
            <span className="text-[15px] text-ink-2">de 1 à {max} tickets par commande</span>
          </div>
        </div>
        <div>
          <p className={`${step} mb-[14px]`}>2 · Vos coordonnées</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="label">Nom et prénom<input className="field" type="text" autoComplete="name" placeholder="Votre nom complet" value={buyer} onChange={(e) => setBuyer(e.target.value)} />{err("buyerName")}</label>
            <label className="label">Téléphone<input className="field" type="tel" autoComplete="tel" placeholder="+229 01 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />{err("phone")}</label>
            <label className="label sm:col-span-2">E-mail (pour recevoir les tickets)<input className="field" type="email" autoComplete="email" placeholder="nom@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} />{err("email")}</label>
          </div>
        </div>
        <div>
          <p className={`${step} mb-[6px]`}>3 · Un nom par ticket</p>
          <p className="mb-[14px] mt-0 text-[14px] text-ink-2">Chaque ticket porte le nom de la personne qui l&apos;utilisera à l&apos;entrée.</p>
          <div className="flex flex-col gap-[10px]">
            {Array.from({ length: qty }, (_, i) => (
              <label key={i} className="grid grid-cols-[84px_1fr] items-center gap-4 text-[14px] font-bold sm:grid-cols-[110px_1fr]">
                <span>Ticket {i + 1}</span>
                <input className="field" type="text" maxLength={80} value={holders[i] ?? ""} placeholder={i === 0 ? buyer.trim() || "Votre nom (par défaut)" : `Nom de l’invité ${i + 1}`} onChange={(e) => setHolders((h) => { const n = [...h]; n[i] = e.target.value; return n; })} />
              </label>
            ))}
          </div>
        </div>
      </div>
      <aside className="rounded-[20px] bg-frost p-6 lg:sticky lg:top-[100px] lg:p-7">
        <div className="mb-6 flex rounded-[16px] bg-white" style={{ boxShadow: "0 30px 60px -36px rgba(94,6,20,.5)" }}>
          <div className="min-w-0 flex-1 border-r-2 border-dashed border-line p-5">
            <p className="mb-[6px] mt-0 text-[10px] font-bold uppercase tracking-[.16em] text-ink-2">Marché de Noël 2026 · Soirée</p>
            <p className="mb-2 mt-0 font-script text-[32px] leading-[1.1] text-red">Soirée festive</p>
            <p className="m-0 text-[10px] font-bold uppercase tracking-[.14em] text-ink-2">Au nom de</p>
            <p className="mb-0 mt-[2px] break-words font-serif text-[20px] uppercase">{(holders[0] ?? "").trim() || buyer.trim() || "Votre nom ici"}</p>
          </div>
          <div className="flex w-[104px] items-center justify-center"><SampleQr size={64} /></div>
        </div>
        <div className="flex justify-between border-t border-[#E8DDD6] py-3 text-[15px]"><span>{qty} × ticket soirée</span><span>{fcfa(price)} F</span></div>
        <div className="flex items-baseline justify-between border-t border-[#E8DDD6] pb-[22px] pt-[14px]"><span className="font-bold">Total</span><span className="font-serif text-[36px] text-red">{fcfa(qty * price)} FCFA</span></div>
        {global && <p className="mb-4 mt-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red" role="alert">{global}</p>}
        <button type="submit" disabled={busy} className="btn btn-red flex h-[60px] w-full items-center justify-center gap-[10px] rounded-full border-0 text-[17px] font-bold disabled:opacity-60">
          {busy ? "Envoi en cours…" : <>Payer en ligne <span className="arr" aria-hidden>→</span></>}
        </button>
        <p className="mb-0 mt-[14px] text-center text-[13px] text-ink-2">Tickets envoyés par e-mail et disponibles sur le site après paiement.</p>
      </aside>
    </form>
  );
}
