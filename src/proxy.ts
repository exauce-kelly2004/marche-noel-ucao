import { getIronSession } from "iron-session";
import { NextResponse, type NextRequest } from "next/server";

/**
 * 1. Séparation des adresses (si ADMIN_HOST est défini) :
 *    - le dashboard n'existe QUE sur l'adresse admin ; sur le site public, /admin répond 404 ;
 *    - l'adresse admin ne sert que le dashboard (+ le contrôle des tickets /t/…) ; le reste renvoie au site.
 * 2. Protection de /admin/** et /api/admin/** : session signée (cookie httpOnly) obligatoire.
 *    Chaque page et chaque Server Action d'administration revérifie aussi la session.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase();
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/");

  if (process.env.VERCEL && isAdminPath && !adminHost) {
    return new NextResponse("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
  }

  if (adminHost) {
    const onAdminHost = host === adminHost;
    if (!onAdminHost && isAdminPath) {
      // Sur le site public, le dashboard n'existe pas.
      return new NextResponse("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
    }
    if (onAdminHost && !isAdminPath) {
      if (pathname === "/") return NextResponse.redirect(new URL("/admin", req.url));
      const shared = pathname.startsWith("/t/") || pathname === "/api/upload" || pathname === "/robots.txt";
      if (!shared) {
        const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
        if (site) return NextResponse.redirect(new URL(pathname + search, site));
      }
    }
  }

  if (!isAdminPath || pathname === "/admin/login") return NextResponse.next();

  const res = NextResponse.next();
  let admin = false;
  try {
    const password = process.env.SESSION_SECRET ?? "";
    if (password.length >= 32) {
      const session = await getIronSession<{ admin?: boolean }>(req, res, { password, cookieName: "mdn_admin" });
      admin = session.admin === true;
    }
  } catch {
    admin = false;
  }
  if (admin) return res;
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.redirect(new URL("/admin/login", req.url));
}

// Toutes les pages et API ; les fichiers statiques (images, polices, JS) ne passent pas par ici.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico|woff2?|css|js|map)$).*)"],
};
