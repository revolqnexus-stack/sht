import { getLocale, getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import type { AppLocale } from "@/lib/i18n/routing";

import { PageHero } from "./page-parts";

/**
 * Plain-language legal pages for a WhatsApp-and-walk-in shop: no accounts,
 * no online payments. TODO_CONTENT: the owner reviews these before launch.
 */
export async function LegalPage({
  page,
  paragraphs,
}: {
  page: "privacy" | "terms" | "refunds";
  paragraphs: number;
}) {
  const t = await getTranslations(`legal.${page}`);
  const legal = await getTranslations("legal");
  const locale = (await getLocale()) as AppLocale;

  return (
    <>
      <PageHero
        eyebrow={business.name[locale]}
        title={t("title")}
        sub={legal("updated", { date: "20 Dec 2026" })}
      />
      <section className="ruled px-6 py-16 md:py-24">
        <div className="mx-auto flex max-w-[680px] flex-col gap-6">
          {Array.from({ length: paragraphs }, (_, i) => (
            <p key={i} className="body-3 md:text-lg md:leading-8">
              {t(`p${i + 1}`)}
            </p>
          ))}
        </div>
      </section>
    </>
  );
}
