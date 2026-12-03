import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { rateLimit, saveUpload } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

/**
 * Envoi de fichiers réservé à l'administrateur connecté (photos de stands, logos, affiche, PDF).
 * Le site public n'accepte plus aucun envoi de fichier.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  if (!(await rateLimit("admin-upload", 60, 10 * 60_000))) {
    return NextResponse.json({ error: "Trop d'envois. Réessayez dans quelques minutes." }, { status: 429 });
  }
  try {
    const form = await req.formData();
    const f = form.get("file");
    if (!(f instanceof File) || f.size === 0) return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    const url = await saveUpload(f, "admin", true);
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Envoi impossible." }, { status: 400 });
  }
}
