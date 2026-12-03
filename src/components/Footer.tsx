import Image from "next/image";
import Link from "next/link";
import { getContent, getSettings } from "@/lib/data";
import { VENUE } from "@/lib/constants";

/** « +229 66 40 53 77 » → « tel:+22966405377 » ; numéro local → préfixe +229. */
export function telHref(n: string) {
  const d = n.replace(/[^\d+]/g, "");
  return `tel:${d.startsWith("+") ? d : `+229${d}`}`;
}

export default async function Footer() {
  const [settings, content] = await Promise.all([getSettings(), getContent()]);
  const socials = Object.entries(settings.socials ?? {}).filter(([, v]) => v);
  return (
    <footer id="infos" className="bg-ink text-white">
      <div className="wrap max-w-[1200px] pb-9 pt-20">
        <div className="grid grid-cols-1 gap-12 border-b border-white/15 pb-12 lg:grid-cols-3">
          <div>
            <Image src="/brand/logo-ucao-blanc.png" alt="Logo UCAO-UUC" width={190} height={144} className="mb-[18px] h-[72px] w-auto" />
            <p className="m-0 font-serif text-[26px] font-medium leading-[1.2]">{content["footer.tagline"]}</p>
          </div>
          <div>
            <p className="mb-[14px] mt-0 text-[13px] font-extrabold uppercase tracking-[.16em] text-white/70">Infos pratiques</p>
            <p className="mb-2 mt-0 text-[16px]">{VENUE}</p>
            <p className="mb-2 mt-0 text-[16px]">16, 17 et 18 décembre 2026</p>
            <p className="m-0 text-[16px]">
              Infoline :{" "}
              {settings.infoline.map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a href={telHref(n)} className="font-extrabold text-white hover:text-white hover:underline">{n}</a>
                </span>
              ))}
            </p>
          </div>
          <div>
            <p className="mb-[14px] mt-0 text-[13px] font-extrabold uppercase tracking-[.16em] text-white/70">Liens</p>
            <div className="flex flex-col gap-2 text-[16px] [&_a]:text-white [&_a:hover]:underline">
              <Link href="/programme">Programme</Link>
              <Link href="/stands">Vitrine des exposants</Link>
              <Link href="/stands/reserver">Réserver un stand</Link>
              <Link href="/billetterie">Billetterie de la soirée</Link>
              <a href="https://www.ucaobenin.org/" target="_blank" rel="noopener noreferrer">Site de l&apos;UCAO-UUC</a>
              {socials.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="capitalize">{name}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-4 pt-6 text-[13px] text-white/75">
          <span>© 2026 UCAO-UUC · ESMEA</span>
          <span>
            Conçu et développé par la promotion <strong className="text-white">IG3 — Informatique de Gestion · 2026-2027</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
