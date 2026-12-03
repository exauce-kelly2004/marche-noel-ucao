import type { Metadata } from "next";
import Link from "next/link";
import ReserveForm from "@/components/ReserveForm";
import { PageHero } from "@/components/ui";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Réserver un stand",
  description: "Réservez votre stand au Marché de Noël UCAO-UUC : 3 jours, du 16 au 18 décembre 2026. Paiement en ligne sécurisé, publication automatique.",
};

export default async function ReserverPage({ searchParams }: { searchParams: Promise<{ profil?: string }> }) {
  const [settings, sp] = await Promise.all([getSettings(), searchParams]);
  return (
    <>
      <PageHero kicker="Devenir exposant" title="Réserver un stand">
        Votre stand se construit sous vos yeux à mesure que vous remplissez le formulaire.
      </PageHero>
      <section className="bg-frost">
        {settings.standsOpen ? (
          <ReserveForm internal={settings.prices.standInternal} external={settings.prices.standExternal} initialExternal={sp.profil === "externe"} />
        ) : (
          <div className="wrap max-w-[760px] py-24 text-center">
            <h2 className="h2 !mb-4">Les réservations sont fermées pour le moment.</h2>
            <p className="mb-8 mt-0 text-[17px] text-ink-2">Revenez bientôt ou contactez l&apos;infoline pour toute question.</p>
            <Link href="/infos" className="btn btn-red inline-flex h-14 items-center rounded-full px-7 font-bold">Infos pratiques →</Link>
          </div>
        )}
      </section>
    </>
  );
}
