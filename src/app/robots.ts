import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/constants";

/** L'espace admin, les tickets et les confirmations ne doivent jamais être indexés. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/confirmation", "/t/", "/ticket", "/paiement-test"] }],
    host: siteUrl(),
  };
}
