import { getTranslations } from "next-intl/server";

import { Ornament } from "@/components/site/dividers";
import { EnquirySection } from "@/components/site/enquiry-section";
import { GoogleReviews } from "@/components/site/google-reviews";
import { Hero } from "@/components/site/sections/home/hero";
import { HomeFaq } from "@/components/site/sections/home/home-faq";
import { HowToOrder } from "@/components/site/sections/home/how-to-order";
import { KitFinder } from "@/components/site/sections/home/kit-finder";
import { Notebooks } from "@/components/site/sections/home/notebooks";
import { PublishersBand } from "@/components/site/sections/home/publishers-band";
import { Schools } from "@/components/site/sections/home/schools";
import { Shelves } from "@/components/site/sections/home/shelves";
import { Stats } from "@/components/site/sections/home/stats";
import { Tagline } from "@/components/site/sections/home/tagline";
import { TrustStrip } from "@/components/site/sections/home/trust-strip";
import { Visit } from "@/components/site/sections/home/visit";
import { bookStoreJsonLd, jsonLdString } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home.meta");
  return pageMetadata({
    path: "/",
    title: t("title"),
    description: t("description"),
  });
}

/**
 * Home (R8). Sections alternate between canvas, card and coloured bands,
 * separated by torn edges and the logo ornament, so the page has a rhythm.
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(bookStoreJsonLd()) }}
      />
      <Hero />
      <TrustStrip />
      <KitFinder />
      <Stats />
      <Shelves />
      <Notebooks />
      <Schools />
      <PublishersBand number="05" />
      <HowToOrder number="06" />
      <Tagline />
      <GoogleReviews number="07" />
      <EnquirySection number="08" />
      <Visit number="09" />
      <Ornament />
      <HomeFaq number="10" />
    </>
  );
}
