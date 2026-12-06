"use client";

import { useState } from "react";
import { MAX_PHONES, cleanDigits, parsePhones, serializePhones, type PhoneKind } from "@/lib/phones";

type Row = { kind: PhoneKind; digits: string };
const inp = "h-10 min-w-0 flex-1 rounded-[8px] border border-field bg-white px-[10px] text-[14px] font-medium text-ink focus:border-red focus:outline-none";

/**
 * Numéros publics de l'exposant, un par ligne, avec leur type : WhatsApp ou appel direct.
 * Le site ne peut pas savoir seul si un numéro est sur WhatsApp : le lien « Vérifier » ouvre
 * la conversation WhatsApp pour le contrôler en un clic.
 */
export default function PhonesField({ value, onChange }: { value: string; onChange: (stored: string) => void }) {
  const [rows, setRows] = useState<Row[]>(() => parsePhones(value).map((p) => ({ kind: p.kind, digits: p.label })));
  const update = (next: Row[]) => { setRows(next); onChange(serializePhones(next)); };
  const setRow = (i: number, patch: Partial<Row>) => update(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  return (
    <div className="flex flex-col gap-[6px] text-[12px] text-ink-2 sm:col-span-2">
      <span>Numéros de l&apos;exposant affichés sur sa fiche (facultatif, {MAX_PHONES} maximum)</span>
      <input type="hidden" name="phones" value={serializePhones(rows)} />
      {rows.map((r, i) => {
        const d = cleanDigits(r.digits);
        return (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <input className={inp} value={r.digits} onChange={(e) => setRow(i, { digits: e.target.value })} placeholder="01 28 21 21 60" inputMode="tel" aria-label={`Numéro ${i + 1}`} />
            <div role="radiogroup" aria-label={`Type du numéro ${i + 1}`} className="flex overflow-hidden rounded-[8px] border border-field text-[13px] font-bold">
              {(["wa", "tel"] as const).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={r.kind === k} onClick={() => setRow(i, { kind: k })}
                  className={`h-10 border-0 px-3 ${r.kind === k ? "bg-red text-white" : "bg-white text-ink"}`}>
                  {k === "wa" ? "WhatsApp" : "Appel"}
                </button>
              ))}
            </div>
            {d.length >= 8 && (
              <a href={`https://wa.me/229${d}`} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold">Vérifier sur WhatsApp ↗</a>
            )}
            <button type="button" onClick={() => update(rows.filter((_, k) => k !== i))} className="border-0 bg-transparent text-[13px] font-bold text-ink-2 underline">Retirer</button>
          </div>
        );
      })}
      {rows.length < MAX_PHONES && (
        <button type="button" onClick={() => update([...rows, { kind: "tel", digits: "" }])} className="self-start border-0 bg-transparent p-0 text-[13px] font-bold text-red">+ Ajouter un numéro</button>
      )}
      <span>Uniquement avec l&apos;accord de l&apos;exposant. « WhatsApp » affiche un bouton WhatsApp sur sa fiche, « Appel » un bouton pour appeler.</span>
    </div>
  );
}
