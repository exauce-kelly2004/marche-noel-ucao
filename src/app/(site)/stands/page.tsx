import type { Metadata } from "next";
import Split from "@/components/site/Split";
import StandsGrid from "@/components/site/StandsAlley";
import { getContent, getPublishedStands } from "@/lib/data";

export const metadata: Metadata = {
  title: "Les stands",
  description: "Les stands confirmés du Marché de Noël de l'UCAO-UUC : gastronomie, boissons, mode, artisanat, high-tech et plus.",
};

export default async function StandsPage() {
  // Seuls les stands publiés depuis le dashboard sont affichés.
  const [stands, content] = await Promise.all([getPublishedStands(), getContent()]);
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="kicker">Marché de Noël de l&apos;UCAO-UUC · 16, 17 et 18 décembre 2026</p>
          <Split as="h1" text="Les stands du marché" />
          <p className="lead">{content["stands.lead"]}</p>
          {stands.length === 0 && <a className="btn btn-main" href="/#stands">Comment exposer au marché</a>}
        </div>
      </section>
      {stands.length > 0 && (
        <section className="stands page-body">
          <div className="wrap">
            <StandsGrid stands={stands} />
          </div>
        </section>
      )}
    </>
  );
}
