import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/espace-client/tableau-de-bord", "/admin"],
    },
    sitemap: "https://www.legal-leader.fr/sitemap.xml",
  };
}
