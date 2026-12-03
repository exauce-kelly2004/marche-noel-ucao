import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import Image from "next/image";
import { AdminNav } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/session";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Espace admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const db = await getDb();
  const [stands] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.stands);
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF6F3] lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-1 bg-red bg-[radial-gradient(80%_50%_at_50%_0%,rgba(255,255,255,.12),transparent_70%)] px-4 py-5 text-white lg:sticky lg:top-0 lg:h-screen lg:py-6">
        <div className="flex items-center gap-[10px] px-2 pb-4 lg:pb-6">
          <Image src="/brand/logo-ucao-couleur.png" alt="Logo UCAO-UUC" width={105} height={80} className="h-11 w-11 rounded-full bg-white object-contain p-1" />
          <span className="leading-[1.2]"><strong className="block font-serif text-[15px] font-semibold tracking-[-.01em]">Marché de Noël</strong><span className="text-[12px] text-white/75">UCAO-UUC · Espace admin</span></span>
        </div>
        <AdminNav badges={{ "/admin/stands": stands.n }} />
        <div className="mt-3 flex items-center gap-[10px] rounded-[14px] bg-white/[.12] p-[14px] lg:mt-auto">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white text-[13px] font-bold text-red">AD</span>
          <span className="text-[13px] leading-[1.2]"><strong className="block">Administrateur</strong><span className="text-white/75">Compte unique</span></span>
          <form action={logout} className="ml-auto"><button type="submit" className="border-0 bg-transparent text-[13px] font-bold text-white/85 underline hover:text-white">Quitter</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-7 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
