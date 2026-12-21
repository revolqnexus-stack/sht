import { getTranslations } from "next-intl/server";

import { LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.refunds");
  return pageMetadata({ path: "/refunds", title: t("meta") });
}

export default function Page() {
  return <LegalPage page="refunds" paragraphs={3} />;
}
