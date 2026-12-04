import Countdown from "@/components/site/Countdown";
import { Clock, Pin } from "@/components/site/icons";
import Ribbon from "@/components/site/Ribbon";
import Split from "@/components/site/Split";
import StandsGrid from "@/components/site/StandsAlley";
import { fcfa, IDEAS_URL } from "@/lib/constants";
import { getContent, getPublishedStands, getSettings, getSiteFaq, getSponsors } from "@/lib/data";


const HOME_STANDS = 8;

export default async function HomePage() {
  const [settings, content, stands, sponsors, faq] = await Promise.all([
    getSettings(),
    getContent(),
    getPublishedStands(),
    getSponsors(),
    getSiteFaq(),
  ]);
  const { prices } = settings;
  const shown = stands.slice(0, HOME_STANDS);
  const hasSponsors = settings.sponsorsVisible && (sponsors.main !== null || sponsors.officials.length > 0);
  const h1 = ["Le", "Marché", "de Noël", "s'installe", "à", "l'UCAO-UUC."];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <p className="kicker">UCAO-UUC · 16, 17 et 18 décembre 2026</p>
            <h1 aria-label="Le Marché de Noël s'installe à l'UCAO-UUC.">
              {h1.map((w, i) => (
                <span key={i}>
                  <span className="w" aria-hidden="true">
                    <span className={w === "de Noël" ? "hl" : undefined} style={{ ["--i" as string]: i }}>{w}</span>
                  </span>
                  {i < h1.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
            <p className="lead-hero">{content["hero.lead"]}</p>
            <div className="ctas">
              <a className="btn btn-main" href="#stands">Découvrir les stands</a>
              <a className="btn btn-ghost" href="#christmas-chill">Christmas Chill · {fcfa(prices.chillTicket)} F</a>
            </div>
            <ul className="facts-row">
              <li><Pin />UCAO-UUC, Site Saint-Jean, Cotonou</li>
              <li role="timer" aria-label="Temps restant avant l'ouverture"><Clock />Ouverture dans <Countdown target={settings.eventStart} /></li>
            </ul>
          </div>
          <div className="collage" aria-label="Les trois jours du marché">
            <figure className="snap snap-1">
              <div className="pic">
                <img src="/images/accueil-stand.webp" width={1024} height={796} alt="Un stand du marché sous son auvent rayé rouge et blanc, garni de cadeaux" loading="eager" decoding="async" />
              </div>
              <figcaption><b>16 déc.</b> Les stands ouvrent</figcaption>
            </figure>
            <figure className="snap snap-2">
              <div className="pic">
                <img src="/images/accueil-tombola.webp" width={1024} height={796} alt="La roue de la tombola, rouge et blanche, entourée de petits lots" decoding="async" />
              </div>
              <figcaption><b>17 déc.</b> Jeux et concours</figcaption>
            </figure>
            <figure className="snap snap-3">
              <div className="pic">
                <img src="/images/accueil-soiree.webp" width={1024} height={796} alt="Le grand sapin illuminé du Christmas Chill" decoding="async" />
              </div>
              <figcaption><b>18 déc.</b> Christmas Chill</figcaption>
            </figure>
            <span className="sticker" aria-hidden="true"><b>3</b>jours<br />de fête</span>
          </div>
        </div>
      </section>

      <Ribbon variant="r1" dir={1} />

      <section className="ecole">
        <div className="wrap ecole-grid">
          <div>
            <p className="kicker">Bienvenue à l&apos;UCAO-UUC</p>
            <Split text={content["intro.title"]} />
            <p className="lead">{content["intro.text"]}</p>
            <ol className="days">
              <li><span className="n" data-count="16">16</span><div><h3>Mercredi</h3><p className="muted">Ouverture des stands</p></div></li>
              <li><span className="n" data-count="17">17</span><div><h3>Jeudi</h3><p className="muted">Jeux et concours</p></div></li>
              <li><span className="n" data-count="18">18</span><div><h3>Vendredi</h3><p className="muted">Christmas Chill</p></div></li>
            </ol>
          </div>
          <figure className="siege" data-par="-0.07">
            <div className="siege-pic">
              <img src="/images/ucao-siege.webp" width={1419} height={1108} alt="Le siège de l'UCAO-UUC au Site Saint-Jean, Cotonou" loading="lazy" decoding="async" />
            </div>
            <figcaption className="siege-badge">
              <img src="/brand/logo-ucao-couleur.png" alt="" width={115} height={88} />
              <span><b>Siège de l&apos;UCAO-UUC</b>Site Saint-Jean, Cotonou</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="stands" className="stands">
        <div className="wrap">
          {/* L'allée n'apparaît que si l'administrateur a publié au moins un stand */}
          {shown.length > 0 && (
            <div className="alley">
              <p className="kicker">L&apos;allée des stands</p>
              <Split text="Les stands du marché" />
              <p className="lead">{content["stands.lead"]}</p>
              <StandsGrid stands={shown} />
              {stands.length > shown.length && (
                <a className="link sec-link" href="/stands">Voir les {stands.length} stands</a>
              )}
            </div>
          )}
          <div className="rs glass">
            <div className="rs-head">
              <p className="kicker">Exposer au marché</p>
              <Split as="h3" className="rs-title" text="Votre stand au cœur de l'UCAO-UUC" />
            </div>
            <div className="pts" data-par="0.05" aria-label="Tarifs des stands, pour les trois jours">
              <div className="pt-wrap">
                <div className="pt pt-1">
                  <div className="pt-main"><span className="pt-k">Tarif</span><b>Stand interne</b><span>Pour les trois jours du marché</span></div>
                  <div className="pt-stub"><b data-count={prices.standInternal}>{fcfa(prices.standInternal)}</b><span>FCFA</span></div>
                </div>
              </div>
              <div className="pt-wrap">
                <div className="pt pt-2">
                  <div className="pt-main"><span className="pt-k">Tarif</span><b>Stand externe</b><span>Pour les trois jours du marché</span></div>
                  <div className="pt-stub"><b data-count={prices.standExternal}>{fcfa(prices.standExternal)}</b><span>FCFA</span></div>
                </div>
              </div>
            </div>
            <ol className="rs-steps">
              <li><span className="num">1</span><div><b>Rapprochez-vous du BEE</b>Le Bureau Exécutif des Étudiants de l&apos;UCAO-UUC gère toutes les réservations.</div></li>
              <li><span className="num">2</span><div><b>Choisissez votre formule</b>Interne ou externe, le stand vous est réservé pour les trois jours.</div></li>
              <li><span className="num">3</span><div><b>Votre stand s&apos;affiche ici</b>Dès sa confirmation, il rejoint l&apos;allée des stands sur ce site.</div></li>
            </ol>
            <p className="rs-note">Aucune réservation ni aucun paiement en ligne : tout se fait auprès du BEE.</p>
          </div>
        </div>
      </section>

      <section className="cc" id="christmas-chill">
        <div className="cc-band">
          <div className="cc-media" aria-hidden="true">
            <img src="/images/christmas-chill.webp" width={1280} height={832} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="cc-inner">
            <div className="cc-copy" data-par="0.06">
              <p className="cc-kick">Vendredi 18 décembre 2026 · <span className="nw">UCAO-UUC</span></p>
              <Split className="cc-title" text="Christmas Chill" />
              <p className="cc-lead">{content["chill.text"]}</p>
            </div>
            <div className="tk-wrap">
              <div className="tk" role="img" aria-label={`Ticket d'entrée du Christmas Chill : ${fcfa(prices.chillTicket)} francs CFA`}>
                <div className="tk-main"><span className="tk-k">Ticket d&apos;entrée</span><b>Christmas Chill</b><span>Ven. 18 décembre 2026</span><span>UCAO-UUC · Site Saint-Jean</span></div>
                <div className="tk-stub"><b>{fcfa(prices.chillTicket)}</b><span>FCFA</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsors : section absente tant que l'administrateur ne l'a pas activée et n'a publié aucun sponsor */}
      {hasSponsors && (
        <section className="sponsors" id="sponsors">
          <div className="wrap">
            <p className="kicker">Partenaires</p>
            <Split text="Ils accompagnent le Marché de Noël de l'UCAO-UUC" />
            {sponsors.main && (
              <div className="sp-main">
                <div className="sp-logo big">
                  {sponsors.main.logoUrl ? <img src={sponsors.main.logoUrl} alt={sponsors.main.name} style={{ maxWidth: "80%", maxHeight: "70%", objectFit: "contain" }} /> : sponsors.main.name}
                </div>
                <p><b>{sponsors.main.name}</b>{sponsors.main.blurb || content["sponsors.text"]}</p>
              </div>
            )}
            {sponsors.officials.length > 0 && (
              <ul className="sp-grid">
                {sponsors.officials.map((sp) => (
                  <li key={sp.id}>
                    <div className="sp-logo">
                      {sp.logoUrl ? <img src={sp.logoUrl} alt={sp.name} style={{ maxWidth: "78%", maxHeight: "66%", objectFit: "contain" }} /> : sp.name}
                    </div>
                    <span>{sp.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <Ribbon variant="r2" dir={-1} />

      <section id="venir">
        <div className="wrap venir">
          <div>
            <Split text="Venir à l'UCAO-UUC" />
            <p className="addr">Siège de l&apos;UCAO-UUC<br />Site Saint-Jean, Cotonou</p>
            <p className="facts muted">16, 17 et 18 décembre 2026<br />Entrée libre au marché</p>
            <div className="idea glass">
              <p className="idea-k">Boîte à idées</p>
              <h3>Une idée pour le marché&nbsp;?</h3>
              <p>Un stand que vous aimeriez y trouver, une animation, un jeu, un concours, une touche de magie en plus… Le Marché de Noël de l&apos;UCAO-UUC se construit aussi avec vous.</p>
              <a className="btn btn-main" href={IDEAS_URL} target="_blank" rel="noopener noreferrer">Proposer une idée</a>
            </div>
          </div>
          <div className="faq">
            {faq.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
