import { getTranslations } from "next-intl/server";

import { PageHero } from "./page-parts";

/**
 * Plain-language legal pages for a WhatsApp-and-walk-in shop: no accounts,
 * no online payments. Set as a single magazine column with a drop cap.
 * TODO_CONTENT: the owner reviews these before launch.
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

  return (
    <>
      <PageHero
        number="—"
        eyebrow={legal("eyebrow")}
        title={t("title")}
        sub={legal("updated", { date: "20 Dec 2026" })}
      />
      <section className="pb-16 md:pb-20">
        <div className="shell">
          <div className="rule" />
          <div className="mx-auto mt-14 flex max-w-[640px] flex-col gap-6">
            {Array.from({ length: paragraphs }, (_, i) => (
              <p
                key={i}
                className={`body-1 text-charcoal ${i === 0 ? "drop-cap" : ""}`}
              >
                {t(`p${i + 1}`)}
              </p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
