import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (base locale de démonstration) et bcryptjs restent côté Node, hors bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Les migrations SQL sont lues au démarrage en local (PGlite).
  outputFileTracingIncludes: { "/*": ["./drizzle/**/*"] },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  poweredByHeader: false,
  // En-têtes de sécurité : pas d'affichage dans un cadre tiers, pas de détection de type, HTTPS forcé.
  async headers() {
    const base = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
    ];
    const priv = [...base, { key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/:path*", headers: base },
      { source: "/admin/:path*", headers: priv },
      { source: "/api/:path*", headers: priv },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "1mb" } },
};

export default nextConfig;
