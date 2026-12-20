import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { GoogleReviews } from "@/components/site/google-reviews";
import {
  CardGrid,
  InfoCard,
  PageHero,
  PageSection,
} from "@/components/site/page-parts";
import { Sticker } from "@/components/site/sticker";
import { business } from "@/lib/config/business";
import { stickers } from "@/lib/stickers";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * About (R15). Only facts from the brief. The shop's own story, years in
 * business and team photos are TODO_CONTENT.
 */
export default async function AboutPage() {
  const t = await getTranslations("about");
  const frame = stickers.polaroid;
  const { value, count } = business.googleRating;

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "hourglass",
            width: 120,
            rotate: 8,
            className: "right-[8%] bottom-8 hidden md:block",
          },
          {
            name: "wax-seal",
            width: 130,
            rotate: -12,
            className: "top-40 right-[26%] hidden lg:block",
          },
        ]}
      />

      <section
        aria-labelledby="about-what"
        className="relative overflow-x-clip bg-paper px-6 py-16 md:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div data-reveal>
            <h2
              id="about-what"
              className="eyebrow caption-3 tracking-widest text-margin-red uppercase"
            >
              {t("whatTitle")}
            </h2>
            <div className="mt-8 flex max-w-[520px] flex-col gap-4 body-3 text-neutral-800 md:text-lg md:leading-7">
              <p>{t("what1")}</p>
              <p>{t("what2")}</p>
              <p>{t("what3")}</p>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[360px]" data-reveal>
            <div className="absolute top-[13.5%] right-[12%] bottom-[12.5%] left-[22%] overflow-hidden">
              <Image
                src="/art/keyboard-hands.webp"
                width={900}
                height={1080}
                alt=""
                sizes="(min-width: 768px) 240px, 60vw"
                className="size-full object-cover"
              />
            </div>
            <Image
              src={frame.src}
              width={frame.width}
              height={frame.height}
              alt=""
              sizes="(min-width: 768px) 360px, 85vw"
              className="relative h-auto w-full"
            />
            <Sticker
              name="pushpin"
              width={60}
              rotate={10}
              className="-top-4 left-1/2 z-10"
            />
          </div>
        </div>
      </section>

      <PageSection id="about-pillars" title={t("pillarsTitle")} tone="paper-2">
        <CardGrid>
          <InfoCard icon="books" title={t("pillars.p1")}>
            {t("pillars.p1Body")}
          </InfoCard>
          <InfoCard icon="note-clip" title={t("pillars.p2")}>
            {t("pillars.p2Body")}
          </InfoCard>
          <InfoCard icon="envelope" title={t("pillars.p3")}>
            {t("pillars.p3Body")}
          </InfoCard>
          <InfoCard icon="trophy" title={t("pillars.p4", { rating: value })}>
            {t("pillars.p4Body", { count })}
          </InfoCard>
        </CardGrid>
      </PageSection>

      <GoogleReviews />
    </>
  );
}
