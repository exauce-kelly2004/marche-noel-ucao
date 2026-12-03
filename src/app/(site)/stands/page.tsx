import type { Metadata } from "next";
import StandsGrid from "@/components/StandsGrid";
import { PageHero } from "@/components/ui";
import { getPublishedStands } from "@/lib/data";

export const metadata: Metadata = {
  title: "Les stands",
  description: "Découvrez les stands confirmés du Marché de Noël UCAO-UUC : gastronomie, mode, beauté, artisanat, high-tech et plus.",
};

export default async function StandsPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  // Seuls les stands publiés depuis le dashboard sont affichés.
  const [stands, sp] = await Promise.all([getPublishedStands(), searchParams]);
  return (
    <>
      <PageHero kicker="Marché de Noël · 16, 17 & 18 décembre" title="Les stands">
        Les stands confirmés sont présentés ici avec les informations de l&apos;exposant.
      </PageHero>
      <section className="bg-frost">
        <StandsGrid stands={stands} initialCat={sp.cat ?? "Tous"} />
      </section>
    </>
  );
}
