import { getTranslations } from "next-intl/server";

import { StickerFx } from "@/components/motion/sticker-fx.client";
import { FinalCta } from "@/components/site/sections/home/final-cta";
import { Hero } from "@/components/site/sections/home/hero";
import { KitFinder } from "@/components/site/sections/home/kit-finder";
import { Notebooks } from "@/components/site/sections/home/notebooks";
import { Schools } from "@/components/site/sections/home/schools";
import { Shelves } from "@/components/site/sections/home/shelves";
import { Tagline } from "@/components/site/sections/home/tagline";
import { TrustStrip } from "@/components/site/sections/home/trust-strip";
import { Visit } from "@/components/site/sections/home/visit";

import type { Metadata } from "next";
import "./collage.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * Home (R8), sticker collage edition. Order follows R8: hero, kit finder,
 * trust strip, notebooks, schools, categories, visit, final CTA. Publishers
 * marquee and testimonials wait for real data (A7, A8).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <KitFinder />
      <TrustStrip />
      <Notebooks />
      <Schools />
      <Tagline />
      <Shelves />
      <Visit />
      <FinalCta />
      <StickerFx />
    </>
  );
}
