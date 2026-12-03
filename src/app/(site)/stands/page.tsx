import type { Metadata } from "next";
import StandsGrid from "@/components/StandsGrid";
import { PageHero } from "@/components/ui";
import { getPaidStands, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Les stands",
  description: "Découvrez les stands confirmés du Marché de Noël UCAO-UUC : gastronomie, mode, beauté, artisanat, high-tech et plus.",
};

export default async function StandsPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  // getPaidStands ne lit que les réservations payées : une demande non payée n'apparaît jamais.
  const [stands, settings, sp] = await Promise.all([getPaidStands(), getSettings(), searchParams]);
  return (
    <>
      <PageHero kicker="Marché de Noël · 16, 17 & 18 décembre" title="Les stands">
        Chaque stand apparaît ici, personnalisé avec les informations de l&apos;exposant, dès que sa réservation est payée.
      </PageHero>
      <section className="bg-frost">
        <StandsGrid stands={stands} initialCat={sp.cat ?? "Tous"} open={settings.standsOpen} />
      </section>
    </>
  );
}
