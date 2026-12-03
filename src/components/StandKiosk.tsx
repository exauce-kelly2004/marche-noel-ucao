/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

export type KioskProps = {
  standName: string;
  productName: string;
  category: string;
  exhibitor: string;
  /** null → visuel de la catégorie (photo refusée ou absente). */
  photoUrl: string | null;
  /** Désactive le titre sous le stand (fiche admin). */
  bare?: boolean;
  /** Légendes en blanc quand le stand est posé sur un fond sombre (allée de nuit). */
  onDark?: boolean;
  footer?: ReactNode;
};

/**
 * Stand personnalisé (design system §4, maquette `.kiosk`).
 * La photo du produit est toujours en `object-fit: contain` : elle n'est JAMAIS coupée.
 */
export default function StandKiosk({ standName, productName, category, exhibitor, photoUrl, bare, onDark, footer }: KioskProps) {
  return (
    <article className="stand">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[18px] [container-type:inline-size]"
        style={{ background: "radial-gradient(90% 70% at 50% 30%, #FFFFFF 0%, #F3ECE6 70%, #EADFD7 100%)" }}
      >
        {/* ombre ovale au sol */}
        <span aria-hidden className="absolute bottom-[4.5%] left-[12%] right-[12%] h-[4%] rounded-[50%] bg-[rgba(60,0,10,.18)] blur-[6px]" />
        {/* fronton */}
        <div
          className="absolute left-[13%] right-[13%] top-[7%] flex h-[19%] flex-col items-center justify-center bg-red px-[10%] text-center text-white"
          style={{
            borderRadius: "999px 999px 14px 14px / 120px 120px 14px 14px",
            boxShadow: "inset 0 -6px 0 rgba(0,0,0,.12), 0 10px 20px -10px rgba(94,6,20,.6)",
          }}
        >
          <span className="text-[clamp(6px,3.2cqw,9px)] font-bold uppercase tracking-[.28em] text-white/[.82]">Marché de Noël</span>
          <span className="mt-[3px] max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-serif text-[clamp(13px,7.9cqw,22px)] leading-[1.1]">
            {standName}
          </span>
        </div>
        {/* mâts */}
        {["left-[21%]", "right-[21%]"].map((side) => (
          <span
            key={side}
            aria-hidden
            className={`absolute bottom-[47%] top-[26%] w-[6px] rounded-[3px] ${side}`}
            style={{ background: "linear-gradient(90deg, #B9B0AC, #F2EEEC, #A9A09C)" }}
          />
        ))}
        {/* plateau du comptoir */}
        <div
          className="absolute left-[9%] right-[9%] top-[52%] z-[2] h-[5%] rounded-[10px]"
          style={{ background: "linear-gradient(180deg, #3A2E31, #1C1416)", boxShadow: "0 6px 10px -6px rgba(0,0,0,.6)" }}
        />
        {/* façade */}
        <div
          className="absolute bottom-[8%] left-[11%] right-[11%] top-[55.5%] flex flex-col items-center gap-[6%] rounded-b-[20px] px-[7%] pb-[9%] pt-[6%]"
          style={{ background: "linear-gradient(180deg, #FFFFFF, #F6EFEA)", boxShadow: "inset 0 -10px 0 #C8102E" }}
        >
          <div className="relative w-full flex-1 overflow-hidden rounded-[10px] bg-white">
            {photoUrl ? (
              <img
                className="zoom absolute inset-[6%] h-[88%] w-[88%] object-contain"
                src={photoUrl}
                alt={`Produit : ${productName}`}
                loading="lazy"
              />
            ) : (
              <span className="zoom absolute inset-0 flex flex-col items-center justify-center gap-1 text-ink-2" role="img" aria-label={`Catégorie : ${category}`}>
                <svg width="28%" viewBox="0 0 24 24" aria-hidden>
                  <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#C8102E" />
                </svg>
                <span className="text-[11px] font-bold uppercase tracking-[.14em]">{category}</span>
              </span>
            )}
          </div>
          <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-center text-[12px] font-bold tracking-[.04em] text-ink">
            {productName}
          </span>
        </div>
        <span className="absolute left-[14px] top-[14px] z-[3] rounded-full bg-white/95 px-3 py-[6px] text-[11px] font-bold">{category}</span>
      </div>
      {!bare && (
        <>
          {exhibitor.trim() ? <p className={`mb-[2px] mt-[14px] text-[13px] ${onDark ? "text-white/65" : "text-ink-2"}`}>par {exhibitor}</p> : <span className="mt-[14px] block" />}
          <h3 className={`m-0 font-serif text-[21px] font-medium ${onDark ? "text-white" : ""}`}>{standName}</h3>
        </>
      )}
      {footer}
    </article>
  );
}
