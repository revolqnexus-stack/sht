import { getTranslations } from "next-intl/server";

import {
  Entry,
  EntryGrid,
  PageHero,
  PageSection,
  Steps,
} from "@/components/site/page-parts";
import { Notebooks } from "@/components/site/sections/home/notebooks";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notebooks.meta");
  return pageMetadata({
    path: "/notebooks",
    title: t("title"),
    description: t("description"),
  });
}

/**
 * Custom notebooks (R11). The configurator and price estimate need the shop's
 * real price table (Open Question 13), so this version asks on WhatsApp.
 */
export default async function NotebooksPage() {
  const t = await getTranslations("notebooks");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");

  return (
    <>
      <PageHero
        number="03"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="notebookPen"
        caption={t("caption")}
        sticker={{
          name: "note-clip",
          width: 140,
          rotate: 6,
          className: "-bottom-10 -left-10",
        }}
        label={t("label")}
      >
        <WhatsAppButton href={shopWhatsApp(wa("notebooks"))}>
          {t("cta")}
        </WhatsAppButton>
      </PageHero>

      <PageSection id="options-title" number="03.1" title={t("optionsTitle")}>
        <EntryGrid>
          <Entry index={1} icon="wax-seal" title={t("options.logo")}>
            {t("options.logoBody")}
          </Entry>
          <Entry index={2} icon="note-kraft" title={t("options.size")}>
            {t("options.sizeBody")}
          </Entry>
          <Entry index={3} icon="note-lined" title={t("options.ruling")}>
            {t("options.rulingBody")}
          </Entry>
          <Entry index={4} icon="note-grid" title={t("options.cover")}>
            {t("options.coverBody")}
          </Entry>
        </EntryGrid>
      </PageSection>

      <Notebooks number="03.2" />

      <PageSection id="nb-how" number="03.3" title={c("howTitle")} tone="card">
        <Steps
          steps={[1, 2, 3].map((n) => ({
            title: t(`steps.s${n}`),
            body: t(`steps.s${n}Body`),
          }))}
        />
        <p className="mt-14 annot text-muted">{t("priceNote")}</p>
      </PageSection>
    </>
  );
}
