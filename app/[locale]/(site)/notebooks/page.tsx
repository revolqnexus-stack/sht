import { getTranslations } from "next-intl/server";

import {
  CardGrid,
  InfoCard,
  PageHero,
  PageSection,
  Steps,
} from "@/components/site/page-parts";
import { Notebooks } from "@/components/site/sections/home/notebooks";
import {
  shopWhatsApp,
  WhatsAppButton,
} from "@/components/site/sections/home/shared";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notebooks.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * Custom notebooks (R11). The live configurator and price estimate need the
 * shop's real price table (Open Question 13), so this version asks on WhatsApp.
 */
export default async function NotebooksPage() {
  const t = await getTranslations("notebooks");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");
  const waLink = shopWhatsApp(wa("notebooks"));

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "note-grid",
            width: 200,
            rotate: 8,
            className: "right-[6%] bottom-10 hidden md:block",
          },
          {
            name: "pen-black",
            width: 80,
            rotate: -30,
            className: "top-40 right-[28%] hidden lg:block",
          },
        ]}
      >
        <WhatsAppButton href={waLink} size="lg">
          {t("cta")}
        </WhatsAppButton>
      </PageHero>

      <PageSection id="options-title" title={t("optionsTitle")}>
        <CardGrid>
          <InfoCard icon="wax-seal" title={t("options.logo")}>
            {t("options.logoBody")}
          </InfoCard>
          <InfoCard icon="note-kraft" title={t("options.size")}>
            {t("options.sizeBody")}
          </InfoCard>
          <InfoCard icon="note-lined" title={t("options.ruling")}>
            {t("options.rulingBody")}
          </InfoCard>
          <InfoCard icon="note-crumpled" title={t("options.cover")}>
            {t("options.coverBody")}
          </InfoCard>
        </CardGrid>
      </PageSection>

      <Notebooks />

      <PageSection id="nb-how" title={c("howTitle")} tone="ruled">
        <Steps
          steps={[1, 2, 3].map((n) => ({
            title: t(`steps.s${n}`),
            body: t(`steps.s${n}Body`),
          }))}
        />
        <p className="mt-10 body-5 text-neutral-700">{t("priceNote")}</p>
      </PageSection>
    </>
  );
}
