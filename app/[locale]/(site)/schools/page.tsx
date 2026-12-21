import { getTranslations } from "next-intl/server";

import { EnquirySection } from "@/components/site/enquiry-section";
import { GoogleReviews } from "@/components/site/google-reviews";
import {
  Entry,
  EntryGrid,
  Faq,
  PageHero,
  PageSection,
} from "@/components/site/page-parts";
import { Schools } from "@/components/site/sections/home/schools";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("schools.meta");
  return pageMetadata({
    path: "/schools",
    title: t("title"),
    description: t("description"),
  });
}

/** For Schools (R10), static version until an enquiry form is in scope. */
export default async function SchoolsPage() {
  const t = await getTranslations("schools");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");

  return (
    <>
      <PageHero
        number="02"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="colourStack"
        caption={t("caption")}
        sticker={{
          name: "handshake",
          width: 150,
          rotate: -6,
          className: "-bottom-8 -left-10",
        }}
        label={t("label")}
      >
        <WhatsAppButton href={shopWhatsApp(wa("schoolQuote"))}>
          {t("cta")}
        </WhatsAppButton>
      </PageHero>

      <PageSection id="supply-title" number="02.1" title={t("supplyTitle")}>
        <EntryGrid>
          <Entry index={1} icon="books" title={t("supply.textbooks")}>
            {t("supply.textbooksBody")}
          </Entry>
          <Entry index={2} icon="globe" title={t("supply.gov")}>
            {t("supply.govBody")}
          </Entry>
          <Entry index={3} icon="note-lined" title={t("supply.notebooks")}>
            {t("supply.notebooksBody")}
          </Entry>
          <Entry index={4} icon="fountain-pen" title={t("supply.stationery")}>
            {t("supply.stationeryBody")}
          </Entry>
        </EntryGrid>
      </PageSection>

      <Schools number="02.2" />

      <EnquirySection number="02.3" defaultWho="school" />

      <PageSection
        id="schools-faq"
        number="02.4"
        title={c("faqTitle")}
        tone="card"
      >
        <Faq
          items={[1, 2, 3, 4, 5, 6].map((n) => ({
            q: t(`faq.q${n}`),
            a: t(`faq.a${n}`),
          }))}
        />
      </PageSection>

      <GoogleReviews number="02.5" />
    </>
  );
}
