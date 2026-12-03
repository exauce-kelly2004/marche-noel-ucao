import type { Metadata } from "next";
import TicketForm from "@/components/TicketForm";
import { PageHero } from "@/components/ui";
import { fcfa } from "@/lib/constants";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Billetterie — Soirée festive du 18 décembre",
  description: "Achetez vos tickets nominatifs pour la soirée festive de clôture du Marché de Noël UCAO-UUC, vendredi 18 décembre 2026.",
};

export default async function BilletteriePage({ searchParams }: { searchParams: Promise<{ qte?: string; nom?: string }> }) {
  const [settings, sp] = await Promise.all([getSettings(), searchParams]);
  return (
    <>
      <PageHero tone="ink" kicker="Billetterie · Vendredi 18 décembre 2026" title="La soirée festive de clôture">
        {fcfa(settings.prices.ticket)} FCFA par ticket · un nom et un QR code par personne · Siège de l&apos;UCAO-UUC, Site Saint-Jean
      </PageHero>
      <section className="wrap max-w-[1240px] pb-[72px] pt-12 lg:pb-28 lg:pt-16">
        {settings.ticketsOpen ? (
          <TicketForm price={settings.prices.ticket} max={settings.ticketMaxPerOrder} initialQty={Number(sp.qte) || 1} initialName={(sp.nom ?? "").slice(0, 80)} />
        ) : (
          <div className="mx-auto max-w-[760px] py-12 text-center">
            <h2 className="h2 !mb-4">La billetterie est fermée pour le moment.</h2>
            <p className="m-0 text-[17px] text-ink-2">Revenez bientôt ou contactez l&apos;infoline pour toute question.</p>
          </div>
        )}
      </section>
    </>
  );
}
