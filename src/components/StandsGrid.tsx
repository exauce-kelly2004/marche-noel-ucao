"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StandKiosk from "@/components/StandKiosk";
import { Star } from "@/components/ui";
import { CATEGORIES, publicName } from "@/lib/constants";
import type { PublicStand } from "@/lib/data";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function StandsGrid({ stands, initialCat, open }: { stands: PublicStand[]; initialCat: string; open: boolean }) {
  const [cat, setCat] = useState(CATEGORIES.includes(initialCat as never) ? initialCat : "Tous");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = norm(q.trim());
    return stands.filter((s) => (cat === "Tous" || s.category === cat) && (!n || norm(`${s.standName} ${s.productName} ${s.shortDescription}`).includes(n)));
  }, [stands, cat, q]);
  const chip = (on: boolean) => `rounded-full px-4 py-[9px] text-[14px] transition-colors ${on ? "border border-solid border-ink bg-ink font-bold text-white" : "border border-solid border-line bg-white font-medium text-ink"}`;

  return (
    <div className="wrap max-w-[1240px] pb-[72px] pt-10 lg:pb-[104px] lg:pt-14">
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {["Tous", ...CATEGORIES].map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>{c}</button>
        ))}
        <label className="w-full lg:ml-auto lg:w-auto">
          <span className="sr-only">Rechercher un stand ou un produit</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un stand ou un produit" className="h-[42px] w-full rounded-full border border-line bg-white px-4 text-[14px] text-ink placeholder:text-ink-2 focus:border-red focus:outline-none lg:min-w-[280px]" />
        </label>
      </div>
      {stands.length === 0 ? (
        <div className="flex flex-col items-center rounded-[20px] bg-white px-6 py-16 text-center">
          <Star size={44} />
          <p className="mb-2 mt-5 font-serif text-[28px]">Les premiers stands arrivent bientôt</p>
          <p className="mb-7 mt-0 max-w-[460px] text-[15px] text-ink-2">Chaque stand apparaît ici automatiquement dès que sa réservation est payée.</p>
          {open && <Link href="/stands/reserver" className="btn btn-red inline-flex h-14 items-center gap-2 rounded-full px-7 font-bold">Réserver mon stand <span className="arr" aria-hidden>→</span></Link>}
        </div>
      ) : list.length === 0 ? (
        <p className="m-0 rounded-[20px] bg-white px-6 py-12 text-center text-[16px] text-ink-2" role="status">Aucun stand ne correspond à votre recherche.</p>
      ) : (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((s) => (
            <StandKiosk key={s.id} standName={s.standName} productName={s.productName} category={s.category} exhibitor={publicName(s.firstName, s.lastName)} photoUrl={s.photoUrl}
              footer={s.shortDescription ? <p className="mb-0 mt-[6px] text-[13px] leading-[1.5] text-ink-2">{s.shortDescription}</p> : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
