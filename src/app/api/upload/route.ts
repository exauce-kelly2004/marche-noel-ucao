import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { rateLimit, saveUpload } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

/**
 * Envoi d'images (déjà compressées par le navigateur : WebP, 1600 px max).
 * Public : photo d'un produit (+ version détourée). Admin : logos, affiche, PDF.
 */
export async function POST(req: Request) {
  const admin = await isAdmin();
  if (!admin && !(await rateLimit("upload", 12, 10 * 60_000))) {
    return NextResponse.json({ error: "Trop d'envois. Réessayez dans quelques minutes." }, { status: 429 });
  }
  try {
    const form = await req.formData();
    const out: Record<string, string> = {};
    for (const key of ["file", "cutout"]) {
      const f = form.get(key);
      if (f instanceof File && f.size > 0) {
        out[key] = await saveUpload(f, admin ? "admin" : "stands", admin);
      }
    }
    if (!out.file) return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    return NextResponse.json({ url: out.file, cutoutUrl: out.cutout ?? null });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Envoi impossible." }, { status: 400 });
  }
}
