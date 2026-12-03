import type { Metadata } from "next";
import Image from "next/image";
import { telHref } from "@/components/Footer";
import { Faq } from "@/components/HomeWidgets";
import LocalisationButton from "@/components/LocalisationButton";
import { PageHero } from "@/components/ui";
import { VENUE } from "@/lib/constants";
import { getFaq, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Infos pratiques",
  description: "Dates, lieu, infoline et accès au Marché de Noël UCAO-UUC : Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou, du 16 au 18 décembre 2026.",
};

export default async function InfosPage() {
  const [settings, faq] = await Promise.all([getSettings(), getFaq()]);
  const dt = "text-[12px] font-bold uppercase tracking-[.18em] text-red";
  const dd = "mb-0 ml-0 mt-[6px] font-serif text-[22px] lg:text-[26px]";
  return (
    <>
      <PageHero tone="ink" kicker="Infos pratiques" title="Venir au Marché de Noël">
        Tout ce qu&apos;il faut savoir pour venir, exposer ou nous contacter.
      </PageHero>
      <section className="wrap max-w-[1240px] pb-[72px] pt-14 lg:pb-[88px] lg:pt-[72px]">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <dl className="m-0 grid gap-y-7">
            <div><dt className={dt}>Dates</dt><dd className={dd}>16, 17 et 18 décembre 2026</dd></div>
            <div><dt className={dt}>Lieu</dt><dd className={dd}>{VENUE}</dd></div>
            <div>
              <dt className={dt}>Infoline</dt>
              <dd className={dd}>{settings.infoline.map((n) => <a key={n} href={telHref(n)} className="block text-ink hover:text-red">{n}</a>)}</dd>
            </div>
            <div><dt className={dt}>Horaires</dt><dd className="mb-0 ml-0 mt-[6px] text-[16px] text-ink-2">Publiés avec le programme</dd></div>
          </dl>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-sand">
            <Image src="/images/ucao-siege.webp" alt="Le siège de l'UCAO-UUC" fill sizes="(max-width: 980px) 100vw, 700px" className="object-cover" />
            <LocalisationButton />
          </div>
        </div>
      </section>
      <Faq items={faq} />
    </>
  );
}
