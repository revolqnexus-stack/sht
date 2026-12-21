import { getTranslations } from "next-intl/server";

import NotFound from "../not-found";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");
  return { title: t("title"), robots: { index: false, follow: true } };
}

/**
 * Target of the proxy rewrite for unknown paths. Rendering a real page (not
 * notFound()) sidesteps vercel/next.js#100596, so the 404 copy is in the
 * server HTML; the proxy sets the 404 status.
 */
export default function Missing() {
  return <NotFound />;
}
