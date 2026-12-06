import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Kiosk } from "@/components/site/StandsAlley";
import { getPublishedStand } from "@/lib/data";
import { parsePhones } from "@/lib/phones";

type Props = { params: Promise<{ id: string }> };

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
  const phones = parsePhones(s.phones);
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
            <h1>{s.standName}</h1>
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
                      <a className="sd-tel" href={p.kind === "wa" ? `https://wa.me/${p.intl}` : `tel:+${p.intl}`} {...(p.kind === "wa" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.label}</a>
                      {p.kind === "wa" ? (
                        <a className="sd-wa" href={`https://wa.me/${p.intl}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                      ) : (
                        <a className="sd-wa sd-call" href={`tel:+${p.intl}`}>Appeler</a>
                      )}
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
