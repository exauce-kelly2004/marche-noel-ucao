import Link from "next/link";
import { Star } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="wrap flex max-w-[720px] flex-col items-center py-28 text-center">
      <Star size={44} />
      <p className="kick !mb-3 mt-6">Erreur 404</p>
      <h1 className="mb-4 mt-0 font-serif text-[40px] font-medium lg:text-[56px]">Cette page s&apos;est perdue au marché.</h1>
      <p className="mb-8 mt-0 text-[17px] text-ink-2">Le lien est peut-être incomplet ou la page n&apos;existe plus.</p>
      <Link href="/" className="btn btn-red inline-flex h-14 items-center gap-2 rounded-full px-7 font-bold">Retour à l&apos;accueil <span className="arr" aria-hidden>→</span></Link>
    </section>
  );
}
