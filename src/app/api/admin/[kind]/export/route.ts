import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { CATEGORIES } from "@/lib/constants";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Cellule CSV sûre : guillemets doublés + neutralisation des formules (=, +, -, @) pour Excel. */
function cell(v: unknown): string {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
const csv = (head: string[], rows: unknown[][]) => "﻿" + [head, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");

/** Exports CSV : /api/admin/stands/export (filtres de la liste) et /api/admin/tickets/export. */
export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await isAdmin())) return new Response("Non autorisé", { status: 401 });
  const { kind } = await params;
  const db = await getDb();
  let body: string;

  if (kind === "stands") {
    const sp = new URL(req.url).searchParams;
    const s = schema.standBookings;
    const where: SQL[] = [];
    const statut = sp.get("statut") ?? "";
    const profil = sp.get("profil");
    const cat = sp.get("cat") ?? "";
    if (["pending", "paid", "hidden", "cancelled"].includes(statut)) where.push(eq(s.status, statut as "paid"));
    if (profil === "internal" || profil === "external") where.push(eq(s.exhibitorType, profil));
    if (CATEGORIES.includes(cat as never)) where.push(eq(s.category, cat as "Autre"));
    const rows = await db.select().from(s).where(where.length ? and(...where) : undefined).orderBy(desc(s.createdAt));
    body = csv(
      ["Référence", "Statut", "Profil", "Prénom", "Nom", "Téléphone", "E-mail", "Stand", "Produit", "Catégorie", "Description", "Montant", "Photo", "Payé le", "Créé le"],
      rows.map((r) => [r.ref, r.status, r.exhibitorType === "internal" ? "Interne" : "Externe", r.firstName, r.lastName, r.phone, r.email, r.standName, r.productName, r.category, r.shortDescription, r.amount, r.photoStatus, r.paidAt, r.createdAt]),
    );
  } else if (kind === "tickets") {
    const t = schema.tickets;
    const o = schema.ticketOrders;
    const rows = await db.select().from(t).innerJoin(o, eq(t.orderId, o.id)).orderBy(asc(t.number));
    body = csv(
      ["Ticket", "Titulaire", "Statut", "Entrée le", "Commande", "Acheteur", "Téléphone", "E-mail", "Payé le"],
      rows.map((r) => [r.tickets.number, r.tickets.holderName, r.tickets.status, r.tickets.checkedInAt, r.ticket_orders.ref, r.ticket_orders.buyerName, r.ticket_orders.phone, r.ticket_orders.email, r.ticket_orders.paidAt]),
    );
  } else {
    return new Response("Export inconnu", { status: 404 });
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="marche-noel-${kind}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
