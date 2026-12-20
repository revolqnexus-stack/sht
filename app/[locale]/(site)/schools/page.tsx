import { getTranslations } from "next-intl/server";

import { GoogleReviews } from "@/components/site/google-reviews";
import {
  CardGrid,
  Faq,
  InfoCard,
  PageHero,
  PageSection,
} from "@/components/site/page-parts";
import { Schools } from "@/components/site/sections/home/schools";
import {
  shopWhatsApp,
  WhatsAppButton,
} from "@/components/site/sections/home/shared";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("schools.meta");
  return { title: t("title"), description: t("description") };
}

/** For Schools (R10), static version until the leads form lands. */
export default async function SchoolsPage() {
  const t = await getTranslations("schools");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");
  const waLink = shopWhatsApp(wa("schoolQuote"));

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "books",
            width: 280,
            rotate: -6,
            className: "-right-12 bottom-6 hidden md:block",
          },
          {
            name: "handshake",
            width: 170,
            rotate: 8,
            className: "top-36 right-[26%] hidden lg:block",
          },
        ]}
      >
        <WhatsAppButton href={waLink} size="lg">
          {t("cta")}
        </WhatsAppButton>
      </PageHero>

      <PageSection id="supply-title" title={t("supplyTitle")}>
        <CardGrid>
          <InfoCard icon="books" title={t("supply.textbooks")}>
            {t("supply.textbooksBody")}
          </InfoCard>
          <InfoCard icon="globe" title={t("supply.gov")}>
            {t("supply.govBody")}
          </InfoCard>
          <InfoCard icon="note-lined" title={t("supply.notebooks")}>
            {t("supply.notebooksBody")}
          </InfoCard>
          <InfoCard icon="fountain-pen" title={t("supply.stationery")}>
            {t("supply.stationeryBody")}
          </InfoCard>
        </CardGrid>
      </PageSection>

      <Schools />

      <PageSection id="schools-faq" title={c("faqTitle")} tone="paper-2">
        <Faq
          items={[1, 2, 3, 4, 5, 6].map((n) => ({
            q: t(`faq.q${n}`),
            a: t(`faq.a${n}`),
          }))}
        />
      </PageSection>

      <GoogleReviews />
    </>
  );
}
