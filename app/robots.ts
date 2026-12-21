import { siteUrl } from "@/lib/seo/metadata";

import type { MetadataRoute } from "next";

/** Index the public site; keep admin, API and the internal 404 target out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/missing", "/te/missing"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
