import { ImageResponse } from "next/og";

export const alt = "Marché de Noël UCAO-UUC 2026 — 16, 17 & 18 décembre, Cotonou";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image de partage (Open Graph) : carte rouge, sans photo ni donnée variable. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#C8102E", color: "#FFFFFF", padding: 72 }}>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 6, textTransform: "uppercase", color: "rgba(255,255,255,.85)" }}>UCAO-UUC · 16, 17 &amp; 18 décembre 2026</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 1 }}>Le Marché</div>
          <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 1.1 }}>de Noël</div>
          <div style={{ fontSize: 34, marginTop: 24, color: "rgba(255,255,255,.92)" }}>Trois jours de marché, de jeux et de fête à l&apos;université.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(255,255,255,.85)" }}>
          <div>Siège de l&apos;UCAO-UUC, Site Saint-Jean, Cotonou</div>
          <div style={{ fontWeight: 700 }}>ESMEA · IG3</div>
        </div>
      </div>
    ),
    size,
  );
}
