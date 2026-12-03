import type { Metadata } from "next";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { checkInTicket } from "@/app/admin/actions";
import TicketView, { loadTicket } from "@/components/TicketView";
import { hhmm } from "@/components/ui";
import { getDb, schema } from "@/db";
import { isAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Ticket", robots: { index: false } };

/**
 * Lien encodé dans le QR.
 * Visiteur : affiche son ticket. Admin connecté : écran de contrôle d'entrée.
 */
export default async function QrLandingPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ ok?: string }> }) {
  const [{ code: raw }, sp] = await Promise.all([params, searchParams]);
  const code = decodeURIComponent(raw);
  if (!(await isAdmin())) return <TicketView code={code} />;

  const t = await loadTicket(code);
  const db = await getDb();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.tickets).where(eq(schema.tickets.status, "used"));
  const justValidated = sp.ok === "1" && t?.status === "used";

  // vert = entrée validée ou ticket valide · orange = déjà utilisé · rouge = invalide / annulé
  const tone = !t || t.status === "cancelled" ? "bg-red" : t.status === "used" && !justValidated ? "bg-pending" : "bg-success";
  return (
    <section className={`${tone} min-h-[78vh] text-white`}>
      <div className="wrap flex max-w-[720px] flex-col items-center py-14 text-center">
        <p className="mb-6 mt-0 text-[12px] font-bold uppercase tracking-[.2em] text-white/80">Contrôle d&apos;entrée · {n} entrée{n > 1 ? "s" : ""} validée{n > 1 ? "s" : ""}</p>
        {!t ? (
          <>
            <h1 className="mb-3 mt-0 font-serif text-[52px] font-medium leading-[1.05]">Ticket invalide</h1>
            <p className="m-0 text-[18px] text-white/90">Signature incorrecte ou ticket inconnu. Entrée refusée.</p>
          </>
        ) : (
          <>
            <p className="m-0 text-[14px] font-bold uppercase tracking-[.16em] text-white/80">{t.number}</p>
            <h1 className="my-4 break-words font-serif text-[52px] font-medium uppercase leading-[1.05] lg:text-[76px]">{t.holderName}</h1>
            {t.status === "valid" && (
              <>
                <p className="mb-8 mt-0 text-[18px] text-white/90">Ticket valide. Vérifiez l&apos;identité puis validez l&apos;entrée.</p>
                <form action={checkInTicket}>
                  <input type="hidden" name="code" value={t.code} />
                  <button type="submit" className="btn h-[72px] rounded-full border-0 bg-white px-12 text-[20px] font-extrabold text-success">Valider l&apos;entrée</button>
                </form>
              </>
            )}
            {t.status === "used" && (
              <p className="m-0 text-[26px] font-extrabold">{justValidated ? `Entrée validée à ${hhmm(t.checkedInAt)}` : `Déjà utilisé à ${hhmm(t.checkedInAt)}`}</p>
            )}
            {t.status === "used" && !justValidated && <p className="mb-0 mt-3 text-[17px] text-white/90">Entrée refusée : ce ticket a déjà servi.</p>}
            {t.status === "cancelled" && <p className="m-0 text-[26px] font-extrabold">Ticket annulé — entrée refusée</p>}
          </>
        )}
        <Link href="/admin/scan" className="btn mt-12 inline-flex h-14 items-center rounded-full border-[1.5px] border-white px-8 text-[16px] font-bold text-white hover:text-white">Scanner le ticket suivant →</Link>
      </div>
    </section>
  );
}
