import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Client area is behind the demo gate and noindexed; keep crawlers out.
        disallow: ["/fr/espace-client", "/en/client-area"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
