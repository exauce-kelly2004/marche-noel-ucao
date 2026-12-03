/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import StandKiosk from "@/components/StandKiosk";
import { Countdown, Faq, PricingBlock, ProgramDays, ShareButton, SoireeBlock, type ProgRow } from "@/components/HomeWidgets";
import { CATEGORIES, VENUE, fcfa, publicName, siteUrl } from "@/lib/constants";
import { countPaidStands, getContent, getFaq, getPaidStands, getPoster, getProgram, getSettings, getSponsors } from "@/lib/data";

const MARQUEE = ["Gourmandises", "Mode", "Artisanat", "Beauté", "High-tech", "Jeux", "Tombola", "Soirée"];

export default async function HomePage() {
  const [settings, content, stands, standCount, program, sponsors, poster, faq] = await Promise.all([
    getSettings(), getContent(), getPaidStands(3), countPaidStands(), getProgram(), getSponsors(), getPoster(), getFaq(),
  ]);
  const { prices } = settings;
  const hasSponsors = Boolean(sponsors.main) || sponsors.officials.length > 0;

  return (
    <>
      {/* HERO + COMPTE À REBOURS */}
      <section id="top" className="wrap max-w-[1440px] pt-5">
        <Hero
          kicker={content["hero.kicker"]}
          subtitle={content["hero.subtitle"]}
          texts={[content["hero.slide1"], content["hero.slide2"], content["hero.slide3"].replace("{prix}", fcfa(prices.ticket))]}
          ticketLabel={`Mon ticket · ${fcfa(prices.ticket)} F`}
        />
        <div className="relative z-[6] mx-auto -mt-14 grid max-w-[1240px] grid-cols-1 items-center gap-6 rounded-[28px] border border-line bg-white px-5 py-[26px] lg:grid-cols-2 lg:gap-8 lg:px-10 lg:py-[30px]" style={{ boxShadow: "0 34px 70px -34px rgba(94,6,20,.45)" }}>
          <div>
            <p className="mb-1 mt-0 text-[12px] font-extrabold uppercase tracking-[.2em] text-red">Le marché ouvre dans</p>
            <p className="m-0 font-serif text-[26px] font-medium lg:text-[30px]">Mercredi 16 décembre 2026</p>
            <p className="mb-0 mt-1 text-[15px] text-ink-2">{VENUE}</p>
          </div>
          <Countdown target={settings.eventStart} />
        </div>
      </section>

      {/* PRÉSENTÉ PAR — uniquement si des sponsors sont publiés (aucune donnée inventée) */}
      {hasSponsors && (
        <div className="wrap max-w-[1240px] pt-14">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5 border-y border-line px-8 py-[22px]">
            {sponsors.main && (
              <>
                <span className="text-[12px] font-bold uppercase tracking-[.2em] text-ink-2">Présenté par</span>
                <SponsorLogo name={sponsors.main.name} url={sponsors.main.logoUrl} className="h-14 max-w-[200px]" />
              </>
            )}
            {sponsors.main && sponsors.officials.length > 0 && <span className="hidden h-9 w-px bg-line sm:block" />}
            {sponsors.officials.length > 0 && (
              <>
                <span className="text-[12px] font-bold uppercase tracking-[.2em] text-ink-2">Avec le soutien de</span>
                {sponsors.officials.map((s) => <SponsorLogo key={s.id} name={s.name} url={s.logoUrl} className="h-11 max-w-[120px]" />)}
              </>
            )}
          </div>
        </div>
      )}

      {/* LE MARCHÉ À L'UCAO-UUC */}
      <section className="wrap max-w-[1240px] pb-[72px] pt-[72px] lg:pb-24 lg:pt-[120px]">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-[72px]">
          <div>
            <p className="kick">Bienvenue au marché</p>
            <h2 className="h2 !mb-5">{content["intro.title"]}</h2>
            <p className="mb-9 mt-0 max-w-[460px] text-[17px] leading-[1.7] text-ink-2">{content["intro.text"]}</p>
            <div className="grid grid-cols-3 border-t border-ink">
              {[["01", "Le marché", "Des stands où tout se vend"], ["02", "Jeux & tombola", "Concours et lots chaque jour"], ["03", "La soirée du 18", "La fête de clôture"]].map(([n, t, d], i) => (
                <div key={n} className={`pt-5 ${i === 0 ? "pr-4" : i === 1 ? "border-l border-line px-4" : "border-l border-line pl-4"}`}>
                  <p className="m-0 font-serif text-[44px] leading-none text-red">{n}</p>
                  <p className="mb-0 mt-[10px] text-[15px] font-bold">{t}</p>
                  <p className="mb-0 mt-1 text-[13px] text-ink-2">{d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[1419/1108] overflow-hidden rounded-[20px]">
              <Image className="kb object-cover" style={{ animationDuration: "14s" }} src="/images/ucao-siege.webp" alt="Le siège de l'UCAO-UUC au Site Saint-Jean, Cotonou" fill sizes="(max-width: 980px) 100vw, 640px" />
            </div>
            <div className="absolute bottom-5 left-3 flex items-center gap-[14px] rounded-[14px] bg-white px-5 py-4 lg:-left-7 lg:bottom-7" style={{ boxShadow: "0 24px 50px -24px rgba(94,6,20,.45)" }}>
              <Image src="/brand/logo-ucao-couleur.png" alt="" width={115} height={88} className="h-11 w-auto" />
              <span className="leading-[1.3]"><strong className="block text-[15px]">Siège de l&apos;UCAO-UUC</strong><span className="text-[13px] text-ink-2">Site Saint-Jean, Cotonou</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* BANDEAU */}
      <div className="mq-wrap overflow-hidden bg-red py-[22px] text-white" aria-hidden>
        <div className="mq items-center whitespace-nowrap font-serif text-[28px] font-medium italic">
          {[0, 1].map((k) => MARQUEE.map((w) => (
            <span key={`${k}-${w}`} className="flex items-center"><span className="px-7">{w}</span><span className="text-white/55">✦</span></span>
          )))}
        </div>
      </div>

      {/* PROGRAMME */}
      <section id="programme" className="wrap max-w-[1240px] pb-[72px] pt-[72px] lg:pb-[104px] lg:pt-[120px]">
        <ProgramDays items={program as ProgRow[]} />
        <p className="mb-0 mt-7"><Link href="/programme" className="font-bold">Voir tout le programme →</Link></p>
      </section>

      {/* LES STANDS */}
      <section id="exposants" className="bg-frost">
        <div className="wrap max-w-[1240px] py-[72px] lg:py-28">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-[620px]">
              <p className="kick">Les stands</p>
              <h2 className="h2">Ils seront au marché.</h2>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-[56px] leading-none text-red">{standCount}</span>
              <span className="text-[14px] text-ink-2">{standCount > 1 ? "stands confirmés" : "stand confirmé"}</span>
            </div>
          </div>
          <div className="mb-8 flex flex-wrap gap-2">
            <Link href="/stands" className="rounded-full bg-ink px-4 py-[9px] text-[14px] font-bold text-white hover:text-white">Tous</Link>
            {CATEGORIES.filter((c) => !["Boissons", "Autre"].includes(c)).map((c) => (
              <Link key={c} href={`/stands?cat=${encodeURIComponent(c)}`} className="rounded-full bg-white px-4 py-[9px] text-[14px] font-medium text-ink">{c}</Link>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stands.map((s) => (
              <StandKiosk key={s.id} standName={s.standName} productName={s.productName} category={s.category} exhibitor={publicName(s.firstName, s.lastName)} photoUrl={s.photoUrl} />
            ))}
            {settings.standsOpen && (
              <Link href="/stands/reserver" className="stand btn text-white hover:text-white">
                <div className="flex aspect-[4/5] flex-col justify-between rounded-[18px] bg-red p-7">
                  <span className="text-[12px] font-bold uppercase tracking-[.18em] text-white/[.82]">Places disponibles</span>
                  <span>
                    <span className="mb-[14px] block font-serif text-[34px] leading-[1.1]">Votre stand ici.</span>
                    <span className="inline-flex items-center gap-2 text-[15px] font-bold">Réserver <span className="arr" aria-hidden>→</span></span>
                  </span>
                </div>
                <p className="mb-[2px] mt-[14px] text-[13px] text-ink-2">Publié dès le paiement</p>
                <h3 className="m-0 font-serif text-[21px] font-medium text-ink">Rejoindre le marché</h3>
              </Link>
            )}
          </div>
          <p className="mb-0 mt-7"><Link href="/stands" className="font-bold">Voir tous les stands →</Link></p>
        </div>
      </section>

      {/* TARIFS */}
      <section id="tarifs" className="wrap max-w-[1240px] py-[72px] lg:py-[120px]">
        <PricingBlock internal={prices.standInternal} external={prices.standExternal} open={settings.standsOpen} />
      </section>

      {/* SOIRÉE */}
      <section id="soiree" className="wrap max-w-[1440px] pb-[72px] lg:pb-[104px]">
        <SoireeBlock price={prices.ticket} max={settings.ticketMaxPerOrder} open={settings.ticketsOpen} sponsorName={sponsors.main?.name ?? null} />
      </section>

      {/* AFFICHE OFFICIELLE — absente tant qu'aucune affiche n'est publiée */}
      {poster && (
        <section className="bg-sand">
          <div className="wrap grid max-w-[1240px] grid-cols-1 items-center gap-14 py-[72px] lg:grid-cols-[6fr_5fr] lg:gap-20 lg:py-28">
            <div className="relative flex justify-center">
              <div aria-hidden className="absolute inset-x-[4%] inset-y-[8%] rotate-[4deg] rounded bg-red" />
              <figure className="reveal relative m-0 w-[78%] bg-white p-4" style={{ boxShadow: "0 50px 90px -40px rgba(60,0,10,.55)" }}>
                <img src={poster.imageUrl} alt="Affiche officielle du Marché de Noël UCAO-UUC 2026" className="block h-auto w-full" loading="lazy" />
              </figure>
            </div>
            <div>
              <p className="kick">L&apos;affiche officielle</p>
              <h2 className="h2 !mb-[22px]">Le Marché de Noël, en une affiche.</h2>
              <dl className="mb-9 mt-0 grid grid-cols-[110px_1fr] gap-y-[14px] border-t border-[#DCCFC8] pt-[22px] text-[16px]">
                {[["Dates", "16, 17 et 18 décembre 2026"], ["Lieu", "Siège de l'UCAO-UUC, Site Saint-Jean"], ["Infoline", settings.infoline.join(" · ")]].map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="pt-[3px] text-[12px] font-bold uppercase tracking-[.14em] text-ink-2">{k}</dt>
                    <dd className="m-0">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-3">
                {settings.posterDownload && (
                  <a href={poster.pdfUrl || poster.imageUrl} download className="btn btn-ink inline-flex h-14 items-center gap-[10px] rounded-full px-[26px] text-[15px] font-bold">Télécharger l&apos;affiche</a>
                )}
                {settings.posterShare && <ShareButton url={siteUrl()} title="Marché de Noël UCAO-UUC 2026" />}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SPONSORS — section absente tant qu'aucun sponsor n'est publié */}
      {hasSponsors && (
        <section id="sponsors" className="bg-white">
          <div className="wrap max-w-[1240px] pb-[72px] pt-[72px] lg:pb-28 lg:pt-[120px]">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
              <div className="max-w-[640px]"><p className="kick">Nos sponsors</p><h2 className="h2 lg:!text-[56px] lg:!leading-[1.05]">Ils rendent le Marché de Noël possible.</h2></div>
              <p className="m-0 max-w-[360px] text-[16px] leading-[1.7] text-ink-2">{content["sponsors.text"]}</p>
            </div>
            {sponsors.main && (
              <div className="spons mb-6 grid grid-cols-1 overflow-hidden rounded-[20px] bg-ink text-white lg:grid-cols-[7fr_5fr]">
                <div className="relative m-[14px] flex min-h-[260px] items-center justify-center rounded-[12px] bg-white p-10 lg:min-h-[380px]">
                  <span className="absolute left-[18px] top-[18px] text-[11px] font-bold uppercase tracking-[.2em] text-red">Sponsor principal</span>
                  <SponsorLogo name={sponsors.main.name} url={sponsors.main.logoUrl} className="max-h-[260px] max-w-[80%]" big />
                </div>
                <div className="flex flex-col gap-[18px] px-7 pb-11 pt-8 lg:px-12 lg:pt-12">
                  <span className="self-start rounded-full bg-white px-[14px] py-[7px] text-[12px] font-extrabold uppercase tracking-[.14em] text-red">Présente le Marché de Noël</span>
                  <p className="m-0 font-serif text-[36px] leading-[1.05] lg:text-[44px]">{sponsors.main.name}</p>
                  {sponsors.main.blurb && <p className="m-0 whitespace-pre-line text-[16px] leading-[1.7] text-white/75">{sponsors.main.blurb}</p>}
                  {sponsors.main.website && (
                    <a href={sponsors.main.website} target="_blank" rel="noopener noreferrer" className="btn mt-auto inline-flex h-[54px] items-center gap-[10px] self-start rounded-full bg-white px-6 text-[15px] font-bold text-ink hover:text-ink">
                      Découvrir {sponsors.main.name} <span className="arr" aria-hidden>→</span>
                    </a>
                  )}
                </div>
              </div>
            )}
            {sponsors.officials.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sponsors.officials.map((s) => {
                  const card = (
                    <>
                      <div className="flex h-[200px] items-center justify-center rounded-[12px] bg-white p-8"><SponsorLogo name={s.name} url={s.logoUrl} className="max-h-full max-w-full" big /></div>
                      <div className="flex items-baseline justify-between gap-3 px-[10px] pb-2 pt-[18px]"><span className="font-serif text-[22px] text-ink">{s.name}</span><span className="text-[11px] font-bold uppercase tracking-[.16em] text-red">Sponsor officiel</span></div>
                    </>
                  );
                  return s.website ? (
                    <a key={s.id} href={s.website} target="_blank" rel="noopener noreferrer" className="spons block rounded-[20px] bg-frost p-[14px]">{card}</a>
                  ) : (
                    <div key={s.id} className="spons rounded-[20px] bg-frost p-[14px]">{card}</div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      <Faq items={faq} />
    </>
  );
}

/** Logo d'un sponsor, jamais déformé ; à défaut de logo, son nom. */
function SponsorLogo({ name, url, className, big }: { name: string; url: string; className?: string; big?: boolean }) {
  if (!url) return <span className={`font-serif ${big ? "text-[28px]" : "text-[18px]"} text-ink`}>{name}</span>;
  return <img src={url} alt={name} className={`w-auto object-contain ${className ?? ""}`} loading="lazy" />;
}
