import { getLocale, getTranslations } from "next-intl/server";

import { GoogleReviews } from "@/components/site/google-reviews";
import {
  Entry,
  EntryGrid,
  PageHero,
  PageSection,
} from "@/components/site/page-parts";
import { HandNote, Print, Stamp } from "@/components/site/ui";
import { business } from "@/lib/config/business";
import type { AppLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about.meta");
  return pageMetadata({
    path: "/about",
    title: t("title"),
    description: t("description"),
  });
}

/**
 * About (R15). Only facts from the brief. The shop's own story, years in
 * business and team photographs are TODO_CONTENT.
 */
export default async function AboutPage() {
  const t = await getTranslations("about");
  const a = await getTranslations("annot");
  const locale = (await getLocale()) as AppLocale;
  const { value, count } = business.googleRating;

  return (
    <>
      <PageHero
        number="06"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="shelfReach"
        caption={t("caption")}
        sticker={{
          name: "hourglass",
          width: 90,
          rotate: 8,
          className: "-bottom-8 -left-8",
        }}
        label={t("label")}
      />

      <PageSection id="about-what" number="06.1" title={t("whatTitle")}>
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="drop-cap body-1 text-charcoal">{t("what1")}</p>
            <p className="mt-6 body-1 text-charcoal">{t("what2")}</p>
            <p className="mt-10 border-l border-brass pl-6 heading-3 text-forest">
              {t("what3")}
            </p>
          </div>
          <div
            className="relative mx-auto w-full max-w-[380px] lg:col-span-5 lg:col-start-8"
            aria-hidden="true"
          >
            <Print
              photo="pages"
              locale={locale}
              sizes="(min-width: 1024px) 360px, 80vw"
              rotate={-2}
              caption={t("caption2")}
              number={`${a("fig")} 2`}
            />
            <Stamp
              rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
              centre="BOOKS"
              size={120}
              rotate={12}
              className="absolute -top-8 -right-6"
            />
            <HandNote className="absolute right-4 -bottom-12">
              {t("note")}
            </HandNote>
          </div>
        </div>
      </PageSection>

      <PageSection
        id="about-pillars"
        number="06.2"
        title={t("pillarsTitle")}
        tone="card"
      >
        <EntryGrid>
          <Entry index={1} icon="books" title={t("pillars.p1")}>
            {t("pillars.p1Body")}
          </Entry>
          <Entry index={2} icon="note-clip" title={t("pillars.p2")}>
            {t("pillars.p2Body")}
          </Entry>
          <Entry index={3} icon="envelope" title={t("pillars.p3")}>
            {t("pillars.p3Body")}
          </Entry>
          <Entry
            index={4}
            icon="trophy"
            title={t("pillars.p4", { rating: value })}
          >
            {t("pillars.p4Body", { count })}
          </Entry>
        </EntryGrid>
      </PageSection>

      <GoogleReviews number="06.3" />
    </>
  );
}
