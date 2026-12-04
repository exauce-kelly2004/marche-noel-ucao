import { IDEAS_URL } from "@/lib/constants";
import { getContent, getSettings } from "@/lib/data";

const tel = (n: string) => `tel:+229${n.replace(/\D/g, "")}`;

export default async function SiteFooter() {
  const [s, c] = await Promise.all([getSettings(), getContent()]);
  return (
    <footer>
      <div className="wrap">
        <div className="f-top">
          <div className="f-brand">
            <p className="org">
              <img src="/brand/logo-ucao-couleur.png" alt="UCAO-UUC" width={115} height={88} />
              <span>
                <b>Marché de Noël de l&apos;UCAO-UUC</b>16, 17 et 18 décembre 2026
              </span>
            </p>
            <p className="muted">{c["footer.tagline"]}</p>
          </div>
          <nav className="f-col" aria-label="Pied de page">
            <h3>Le marché</h3>
            <ul>
              <li><a href="/#stands">Les stands</a></li>
              <li><a href="/#christmas-chill">Christmas Chill</a></li>
              <li><a href="/#venir">Infos pratiques</a></li>
              <li><a href={IDEAS_URL} target="_blank" rel="noopener noreferrer">Boîte à idées</a></li>
            </ul>
          </nav>
          {s.contacts.length > 0 && (
            <div className="f-col">
              <h3>Contacts</h3>
              <ul>
                {s.contacts.map((n) => (
                  <li key={n}><a href={tel(n)}>{n}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="f-col">
            <h3>Lieu</h3>
            <p>
              Siège de l&apos;UCAO-UUC
              <br />
              Site Saint-Jean, Cotonou
            </p>
          </div>
        </div>
        <div className="f-bottom">
          <p>© 2026 UCAO-UUC · ESMEA. Tous droits réservés.</p>
          <p>Conçu et développé par la promotion IG3 — Informatique de Gestion, 2026-2027.</p>
        </div>
      </div>
    </footer>
  );
}
