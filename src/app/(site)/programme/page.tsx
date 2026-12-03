import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Star } from "@/components/ui";
import { DAYS, PROGRAM_TYPES } from "@/lib/constants";
import { getProgram, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Programme",
  description: "Le programme des trois jours du Marché de Noël UCAO-UUC : jeux, concours, tombola, animations et soirée festive du 18 décembre.",
};

export default async function ProgrammePage() {
  const [items, settings] = await Promise.all([getProgram(), getSettings()]);
  return (
    <>
      <PageHero kicker="Programme" title="Trois jours au Marché de Noël">
        Jeux, concours, tombola et animations : les horaires de chaque journée apparaissent ici dès leur publication.
      </PageHero>
      <section className="wrap max-w-[1240px] pb-[72px] pt-14 lg:pb-28 lg:pt-[72px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-10">
          {DAYS.map((d) => {
            const rows = items.filter((i) => i.day === d.key);
            return (
              <div key={d.key} className="border-t-[3px] border-red pt-6">
                <p className="m-0 text-[12px] font-bold uppercase tracking-[.18em] text-ink-2">{d.weekday}</p>
                <h2 className="mb-6 mt-1 font-serif text-[72px] font-normal leading-none text-red">{d.num}<span className="text-[22px] text-ink"> déc.</span></h2>
                {rows.length === 0 ? (
                  <div className="row-in flex items-center gap-4 border-y border-line py-[22px]">
                    <Star />
                    <span><strong className="block text-[16px]">Programme bientôt dévoilé</strong><span className="text-[14px] text-ink-2">Les horaires seront publiés ici.</span></span>
                  </div>
                ) : (
                  <div className="border-b border-line">
                    {rows.map((r, i) => (
                      <div key={r.id} className="row-in grid grid-cols-[64px_1fr] gap-4 border-t border-line py-[18px]" style={{ animationDelay: `${i * 0.12}s` }}>
                        <span className="font-serif text-[22px] text-red">{r.startTime}</span>
                        <div>
                          <p className="m-0 text-[16px] font-bold">{r.title}</p>
                          {(r.description || r.place) && <p className="mb-0 mt-1 text-[14px] text-ink-2">{[r.description, r.place].filter(Boolean).join(" · ")}</p>}
                          <p className="mb-0 mt-[6px] text-[11px] font-bold uppercase tracking-[.1em] text-ink-2">{PROGRAM_TYPES[r.type]}{r.endTime ? ` · jusqu'à ${r.endTime}` : ""}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {d.num === "18" && (
                  <p className="mb-0 mt-[18px] rounded-[12px] bg-ink px-4 py-[14px] text-[14px] text-white">
                    <strong>Soirée festive de clôture</strong><br />
                    {settings.ticketsOpen ? <Link href="/billetterie" className="font-bold text-white/[.82] hover:text-white">Acheter un ticket →</Link> : <span className="text-white/70">Billetterie fermée pour le moment</span>}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
