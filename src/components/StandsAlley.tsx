import Link from "next/link";
import Garland from "@/components/Garland";
import StandKiosk from "@/components/StandKiosk";
import type { PublicStand } from "@/lib/data";

/** Emplacement encore libre : silhouette de stand, sans aucun contenu inventé. */
function EmptyPitch({ i }: { i: number }) {
  return (
    <div aria-hidden className="relative aspect-[4/5] rounded-[18px] border border-dashed border-white/20" style={{ opacity: 1 - i * 0.18 }}>
      <span className="absolute left-[13%] right-[13%] top-[7%] h-[19%] border border-dashed border-white/25" style={{ borderRadius: "999px 999px 14px 14px / 120px 120px 14px 14px" }} />
      <span className="absolute bottom-[47%] left-[21%] top-[26%] w-px bg-white/15" />
      <span className="absolute bottom-[47%] right-[21%] top-[26%] w-px bg-white/15" />
      <span className="absolute left-[9%] right-[9%] top-[52%] h-[5%] rounded-[10px] bg-white/[.07]" />
      <span className="absolute bottom-[8%] left-[11%] right-[11%] top-[55.5%] rounded-b-[20px] border border-dashed border-white/15" />
    </div>
  );
}

/**
 * L'allée des stands : section de nuit, guirlande au-dessus, stands confirmés alignés.
 * C'est l'élément marquant de l'accueil.
 */
export default function StandsAlley({ stands, total }: { stands: PublicStand[]; total: number }) {
  return (
    <section id="exposants" className="relative overflow-hidden bg-ink text-white">
      {/* lueur chaude derrière l'allée, dans le rouge de la charte */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px]" style={{ background: "radial-gradient(60% 70% at 50% 0%, rgba(200,16,46,.28) 0%, rgba(200,16,46,0) 70%)" }} />
      <Garland bulbs={26} tone="night" className="relative" />
      <div className="wrap relative max-w-[1240px] pb-[72px] pt-6 lg:pb-28 lg:pt-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 lg:mb-14">
          <div className="max-w-[640px]">
            <h2 className="h2 lg:!text-[60px] lg:!leading-[1.02]">L&apos;allée des stands</h2>
            <p className="mb-0 mt-4 text-[17px] leading-[1.6] text-white/70">
              {total > 0
                ? "Gourmandises, mode, artisanat et cadeaux : voici les stands qui vous attendent du 16 au 18 décembre."
                : "Les stands confirmés par l'organisation s'installeront ici au fil des jours. Revenez bientôt."}
            </p>
          </div>
          {total > 0 && (
            <p className="m-0 flex items-baseline gap-3">
              <span className="font-serif text-[64px] leading-none text-white">{total}</span>
              <span className="text-[15px] text-white/60">{total > 1 ? "stands confirmés" : "stand confirmé"}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {stands.length > 0
            ? stands.map((s) => (
                <StandKiosk key={s.id} standName={s.standName} productName={s.productName} category={s.category} exhibitor={s.exhibitorName} photoUrl={s.photoUrl} onDark />
              ))
            : [0, 1, 2, 3].map((i) => (
                <div key={i} className={i > 1 ? "hidden lg:block" : i > 0 ? "hidden sm:block" : ""}>
                  <EmptyPitch i={i} />
                  <p className="mb-0 mt-[14px] text-[13px] text-white/40">{i === 0 ? "Bientôt ici" : " "}</p>
                </div>
              ))}
        </div>

        {total > stands.length && (
          <p className="mb-0 mt-12 text-center">
            <Link href="/stands" className="btn inline-flex h-14 items-center gap-3 rounded-full bg-white px-8 text-[16px] font-bold text-red hover:text-red">
              Parcourir les {total} stands
            </Link>
          </p>
        )}
        {total > 0 && total <= stands.length && (
          <p className="mb-0 mt-12 text-center">
            <Link href="/stands" className="text-[15px] font-bold text-white underline decoration-white/40 underline-offset-4 hover:text-white hover:decoration-white">Chercher un stand ou un produit</Link>
          </p>
        )}
      </div>
    </section>
  );
}
