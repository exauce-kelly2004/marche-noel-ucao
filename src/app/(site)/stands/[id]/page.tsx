import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Split from "@/components/site/Split";
import { Kiosk } from "@/components/site/StandsAlley";
import { getPublishedStand } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

/** « 0128212160 » → { label: « 01 28 21 21 60 », intl: « 2290128212160 » } */
function phone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00229")) d = d.slice(5);
  else if (d.startsWith("229") && d.length > 10) d = d.slice(3);
  const label = d.length === 10 || d.length === 8 ? d.replace(/(\d{2})(?=\d)/g, "$1 ") : raw.trim();
  return { label, intl: `229${d}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getPublishedStand((await params).id);
  if (!s) return { title: "Stand introuvable" };
  return {
    title: `${s.standName} — ${s.productName}`,
    description: s.shortDescription || `${s.standName} (${s.category}) au Marché de Noël de l'UCAO-UUC, 16, 17 et 18 décembre 2026.`,
  };
}

export default async function StandPage({ params }: Props) {
  const s = await getPublishedStand((await params).id);
  if (!s) notFound();
  const phones = s.phones.split(/[/,;]+/).map((p) => p.trim()).filter((p) => p.replace(/\D/g, "").length >= 8).map(phone);
  const paragraphs = s.details.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <section className="sd">
      <div className="wrap">
        <a className="sd-back" href="/#stands">← Tous les stands</a>
        <div className="sd-grid">
          <div className="sd-media">
            <Kiosk s={s} i={0} />
          </div>
          <div className="sd-info">
            <p className="kicker">{s.category} · Marché de Noël de l&apos;UCAO-UUC</p>
            <Split as="h1" text={s.standName} />
            <p className="sd-prod"><span>Produit phare</span><b>{s.productName}</b></p>
            {s.exhibitorName && <p className="sd-by">Par {s.exhibitorName}</p>}
            {s.shortDescription && <p className="sd-lead">{s.shortDescription}</p>}
            {paragraphs.map((p, i) => (
              <p key={i} className="sd-text">{p}</p>
            ))}
            {phones.length > 0 && (
              <div className="sd-contact glass">
                <h2>Contacter l&apos;exposant</h2>
                <ul>
                  {phones.map((p) => (
                    <li key={p.intl}>
                      <a className="sd-tel" href={`tel:+${p.intl}`}>{p.label}</a>
                      <a className="sd-wa" href={`https://wa.me/${p.intl}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="sd-note">
              À retrouver du 16 au 18 décembre 2026 au siège de l&apos;UCAO-UUC, Site Saint-Jean, Cotonou. Rien ne se vend en ligne : tout se passe au stand.
            </p>
          </div>
        </div>
        {s.posterUrl && (
          <figure className="sd-poster">
            <p className="kicker">L&apos;affiche de l&apos;exposant</p>
            <a className="sd-frame" href={s.posterUrl} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir l'affiche de ${s.standName} en grand`}>
              <img src={s.posterUrl} alt={`Affiche de ${s.standName}`} loading="lazy" decoding="async" />
            </a>
            <figcaption>Touchez l&apos;affiche pour l&apos;ouvrir en grand.</figcaption>
          </figure>
        )}
        <p className="sd-foot">
          <a className="btn btn-main" href="/#stands">Voir tous les stands</a>
        </p>
      </div>
    </section>
  );
}
