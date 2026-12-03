import { eq } from "drizzle-orm";
import Link from "next/link";
import { TicketCard, hhmm } from "@/components/ui";
import { getDb, schema } from "@/db";
import { qrSvg, verifyTicketCode } from "@/lib/qr";

/** Charge un ticket à partir de son code signé ; null si la signature est fausse ou le ticket inconnu. */
export async function loadTicket(code: string) {
  if (!verifyTicketCode(code)) return null;
  const db = await getDb();
  const [t] = await db.select().from(schema.tickets).where(eq(schema.tickets.code, code)).limit(1);
  return t ?? null;
}

export function InvalidTicket() {
  return (
    <section className="wrap max-w-[640px] py-24 text-center">
      <span className="mb-5 inline-flex h-[76px] w-[76px] items-center justify-center rounded-full bg-red-50 text-[36px] text-red" aria-hidden>×</span>
      <h1 className="mb-3 mt-0 font-serif text-[40px] font-medium">Ticket invalide</h1>
      <p className="mb-8 mt-0 text-[17px] text-ink-2">Ce QR code ne correspond à aucun ticket du Marché de Noël.</p>
      <Link href="/billetterie" className="btn btn-red inline-flex h-14 items-center rounded-full px-7 font-bold">Aller à la billetterie</Link>
    </section>
  );
}

/** Vue visiteur : son ticket avec le QR à présenter à l'entrée. */
export default async function TicketView({ code }: { code: string }) {
  const t = await loadTicket(code);
  if (!t) return <InvalidTicket />;
  return (
    <section className="bg-frost">
      <div className="wrap max-w-[620px] py-16 text-center lg:py-20">
        <p className="kick">Mon ticket</p>
        <h1 className="mb-8 mt-0 font-serif text-[36px] font-medium lg:text-[44px]">Soirée festive du 18 décembre</h1>
        <TicketCard holderName={t.holderName} number={t.number} qr={await qrSvg(t.code)} status={t.status} usedAt={hhmm(t.checkedInAt)} />
        <p className="mb-0 mt-6 text-[14px] text-ink-2">
          {t.status === "valid" ? "Présentez ce QR code à l'entrée. Il ne peut être scanné qu'une seule fois." : t.status === "used" ? "Ce ticket a déjà été scanné à l'entrée." : "Ce ticket a été annulé."}
        </p>
      </div>
    </section>
  );
}
