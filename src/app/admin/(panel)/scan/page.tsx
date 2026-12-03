import { desc, eq, sql } from "drizzle-orm";
import { Card, Empty, Head } from "@/components/admin/bits";
import Scanner from "@/components/admin/Scanner";
import { hhmm } from "@/components/ui";
import { getDb, schema } from "@/db";

export default async function ScanPage() {
  const db = await getDb();
  const t = schema.tickets;
  const [[used], [total], last] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(t).where(eq(t.status, "used")),
    db.select({ n: sql<number>`count(*)::int` }).from(t).where(sql`${t.status} <> 'cancelled'`),
    db.select().from(t).where(eq(t.status, "used")).orderBy(desc(t.checkedInAt)).limit(8),
  ]);
  return (
    <>
      <Head title="Contrôle d’entrée" sub="Soirée festive du 18 décembre" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card title="Scanner un ticket" sub="Visez le QR code : le contrôle s'ouvre automatiquement.">
          <Scanner />
        </Card>
        <div className="flex flex-col gap-6">
          <div className="rounded-[14px] bg-ink px-[22px] py-5 text-white">
            <p className="mb-2 mt-0 text-[13px] text-white/65">Entrées validées</p>
            <p className="m-0 font-serif text-[44px] leading-none">{used.n}<span className="text-[20px] text-white/55"> / {total.n}</span></p>
          </div>
          <Card title="Dernières entrées">
            {last.length === 0 ? <Empty>Aucune entrée validée.</Empty> : (
              <ul className="m-0 list-none p-0">
                {last.map((x) => (
                  <li key={x.id} className="flex justify-between gap-3 border-t border-[#F1E9E4] py-[10px] text-[14px]"><span className="font-bold">{x.holderName}</span><span className="whitespace-nowrap text-ink-2">{hhmm(x.checkedInAt)}</span></li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
