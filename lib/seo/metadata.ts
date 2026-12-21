import { getLocale } from "next-intl/server";

import type { AppLocale } from "../i18n/routing";
import type { Metadata } from "next";

/**
 * Canonical origin. NEXT_PUBLIC_SITE_URL when set, otherwise the Vercel
 * production domain, otherwise localhost. Read directly (not via lib/env) so
 * metadata never fails a build over unrelated missing variables.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** `/schools` → `/schools` (en) and `/te/schools` (te). */
export function localePath(path: string, locale: AppLocale): string {
  const clean = path === "/" ? "" : path;
  return locale === "en" ? clean || "/" : `/te${clean}`;
}

/**
 * Page metadata with canonical URL and hreflang alternates (R3.5): en, te
 * and x-default (English).
 */
export async function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title?: string;
  description?: string;
}): Promise<Metadata> {
  const locale = (await getLocale()) as AppLocale;
  const url = localePath(path, locale);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: localePath(path, "en"),
        te: localePath(path, "te"),
        "x-default": localePath(path, "en"),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Sri Hari Traders",
      locale: locale === "te" ? "te_IN" : "en_IN",
      type: "website",
      images: [
        { url: "/og.png", width: 1200, height: 630, alt: "Sri Hari Traders" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.png"],
    },
  };
}
