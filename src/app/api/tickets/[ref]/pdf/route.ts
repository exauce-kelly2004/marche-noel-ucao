import { asc, eq } from "drizzle-orm";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getDb, schema } from "@/db";
import { qrPng, verifyRefKey } from "@/lib/qr";

export const dynamic = "force-dynamic";

const RED = rgb(200 / 255, 16 / 255, 46 / 255);
const INK = rgb(28 / 255, 20 / 255, 22 / 255);
const GREY = rgb(92 / 255, 82 / 255, 84 / 255);
const FROST = rgb(251 / 255, 246 / 255, 241 / 255);

/** Les polices standard PDF ne couvrent que WinAnsi : on retire les caractères hors plage. */
const safe = (s: string) => s.replace(/[^\x20-\x7E -ÿ]/g, "?");

/** PDF de tous les tickets d'une commande payée (un ticket par page A5 paysage). */
export async function GET(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const k = new URL(req.url).searchParams.get("k") ?? undefined;
  if (!verifyRefKey(ref, k)) return new Response("Lien invalide", { status: 403 });

  const db = await getDb();
  const [order] = await db.select().from(schema.ticketOrders).where(eq(schema.ticketOrders.ref, ref)).limit(1);
  if (!order || order.status !== "paid") return new Response("Commande introuvable ou non payée", { status: 404 });
  const list = await db.select().from(schema.tickets).where(eq(schema.tickets.orderId, order.id)).orderBy(asc(schema.tickets.number));

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Tickets ${ref} - Marche de Noel UCAO-UUC 2026`);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const serif = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const italic = await pdf.embedFont(StandardFonts.TimesRomanItalic);

  for (const t of list) {
    const W = 595, H = 420;
    const page = pdf.addPage([W, H]);
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: FROST });
    page.drawRectangle({ x: 30, y: 40, width: W - 60, height: H - 80, color: rgb(1, 1, 1) });
    page.drawRectangle({ x: 30, y: H - 48, width: W - 60, height: 8, color: RED });
    page.drawText("MARCHE DE NOEL UCAO-UUC 2026", { x: 54, y: H - 84, size: 10, font: bold, color: GREY });
    page.drawText(safe("Soirée festive"), { x: 54, y: H - 128, size: 34, font: italic, color: RED });
    page.drawText("AU NOM DE", { x: 54, y: H - 170, size: 9, font: bold, color: GREY });
    const holder = safe(t.holderName.toUpperCase());
    let size = 26;
    while (size > 12 && serif.widthOfTextAtSize(holder, size) > 320) size -= 1;
    page.drawText(holder, { x: 54, y: H - 200, size, font: serif, color: INK });
    const cols: [string, string][] = [["DATE", "Vendredi 18.12.2026"], ["LIEU", "Site Saint-Jean, Cotonou"], ["ADMISSION", "1 personne"]];
    cols.forEach(([a, b], i) => {
      page.drawText(a, { x: 54, y: H - 250 - i * 36, size: 8, font: bold, color: GREY });
      page.drawText(safe(b), { x: 54, y: H - 264 - i * 36, size: 12, font: bold, color: INK });
    });
    // volet QR, séparé par des pointillés
    page.drawLine({ start: { x: 400, y: 52 }, end: { x: 400, y: H - 60 }, thickness: 1.5, color: rgb(0.93, 0.89, 0.87), dashArray: [5, 5] });
    const png = await pdf.embedPng(await qrPng(t.code));
    page.drawImage(png, { x: 418, y: 150, width: 130, height: 130 });
    page.drawText(t.number, { x: 418 + (130 - bold.widthOfTextAtSize(t.number, 11)) / 2, y: 130, size: 11, font: bold, color: INK });
    const once = "Valable 1 fois";
    page.drawText(once, { x: 418 + (130 - regular.widthOfTextAtSize(once, 9)) / 2, y: 114, size: 9, font: regular, color: rgb(31 / 255, 122 / 255, 77 / 255) });
    page.drawText(safe(`Commande ${ref} · Présentez ce QR code à l'entrée. Ticket nominatif, scanné une seule fois.`), { x: 54, y: 58, size: 8, font: regular, color: GREY });
  }

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tickets-${ref}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
