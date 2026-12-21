import { localePath, siteUrl } from "@/lib/seo/metadata";

import type { MetadataRoute } from "next";

const PATHS = [
  "/",
  "/shop",
  "/schools",
  "/notebooks",
  "/publishers",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/refunds",
];

/** Every public page in both locales, with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return PATHS.flatMap((path) =>
    (["en", "te"] as const).map((locale) => ({
      url: `${base}${localePath(path, locale)}`,
      changeFrequency: path === "/" || path === "/shop" ? "weekly" : "monthly",
      priority:
        path === "/"
          ? 1
          : ["/privacy", "/terms", "/refunds"].includes(path)
            ? 0.3
            : 0.8,
      alternates: {
        languages: {
          en: `${base}${localePath(path, "en")}`,
          te: `${base}${localePath(path, "te")}`,
        },
      },
    })),
  );
}
