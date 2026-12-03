/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { ImageResponse } from "next/og";
import { getDb, schema } from "@/db";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Charge une image (locale ou distante) et la convertit en PNG : le moteur d'image ne lit pas le WebP. */
async function toPngDataUri(url: string, origin: string): Promise<string | null> {
  try {
    const buf = url.startsWith("/")
      ? await readFile(path.join(process.cwd(), "public", url))
      : Buffer.from(await (await fetch(new URL(url, origin))).arrayBuffer());
    const sharp = (await import("sharp")).default;
    const png = await sharp(buf).resize(1200, 1200, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch (e) {
    console.error("[affiche] image", e);
    return null;
  }
}

/** Affiche exposant 1080 × 1350 générée à partir des données du stand (maquette AfficheExposant). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Non autorisé", { status: 401 });
  const { id } = await params;
  const db = await getDb();
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Stand introuvable", { status: 404 });
  const [s] = await db.select().from(schema.stands).where(eq(schema.stands.id, id)).limit(1);
  if (!s) return new Response("Stand introuvable", { status: 404 });

  const origin = new URL(req.url).origin;
  const [logo, photo] = await Promise.all([
    toPngDataUri("/brand/logo-ucao-blanc.png", origin),
    s.photoUrl ? toPngDataUri(s.photoUrl, origin) : null,
  ]);

  const img = new ImageResponse(
    (
      <div style={{ width: 1080, height: 1350, display: "flex", flexDirection: "column", background: "#C8102E", color: "#FFFFFF", padding: "64px 72px", position: "relative" }}>
        <svg viewBox="0 0 1080 1350" width="1080" height="1350" style={{ position: "absolute", left: 0, top: 0 }}>
          <g fill="#000000" fillOpacity="0.07">
            <polygon points="0,1350 110,1000 220,1350" /><polygon points="40,1150 110,920 180,1150" />
            <polygon points="860,1350 970,980 1080,1350" /><polygon points="900,1140 970,900 1040,1140" />
          </g>
          <path d="M0 10 Q270 90 540 30 T1080 10" fill="none" stroke="#3a0610" strokeOpacity=".5" strokeWidth="2" />
          {[[90, 38], [200, 56], [310, 58], [420, 44], [660, 44], [770, 56], [880, 52], [990, 34]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="8" fill="#FFFFFF" />)}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 30 }}>
          {logo ? <img src={logo} alt="" height={110} /> : <div />}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1 }}>Marché de Noël</div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase", color: "rgba(255,255,255,.82)", marginTop: 8 }}>Exposant officiel</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: "44px auto 0", width: 620, height: 640, borderRadius: "310px 310px 40px 40px", overflow: "hidden", border: "10px solid #FFFFFF", background: "#F3ECE6", position: "relative" }}>
          {/* contain : la photo du produit n'est jamais recadrée */}
          {photo ? <img src={photo} alt="" width={520} height={520} style={{ objectFit: "contain" }} /> : <div style={{ fontSize: 40, color: "#5C5254" }}>{s.category}</div>}
          <div style={{ position: "absolute", bottom: 24, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "10px 22px", borderRadius: 999, background: "#C8102E", color: "#FFFFFF", fontSize: 20, fontWeight: 700 }}>{s.category}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 40, textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,.85)" }}>{s.standName}</div>
          <div style={{ fontSize: s.productName.length > 20 ? 56 : 72, fontWeight: 700, lineHeight: 1.05, margin: "6px 0 10px" }}>{s.productName}</div>
          {s.exhibitorName ? <div style={{ fontSize: 24, color: "rgba(255,255,255,.85)" }}>{`par ${s.exhibitorName}`}</div> : null}
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 30px", borderRadius: 24, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.25)" }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>16 · 17 · 18 décembre 2026</div>
          <div style={{ fontSize: 22 }}>Siège UCAO-UUC, Site Saint-Jean</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350 },
  );
  img.headers.set("Content-Disposition", `inline; filename="affiche-stand-${s.id.slice(0, 8)}.png"`);
  img.headers.set("Cache-Control", "private, no-store");
  return img;
}
