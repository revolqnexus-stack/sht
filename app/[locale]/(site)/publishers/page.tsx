import { getTranslations } from "next-intl/server";

import { PageHero } from "@/components/site/page-parts";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { business } from "@/lib/config/business";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("publishers.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * Publishers, set as a table of contents. Names in type only, never logos or
 * "partners" (A7), until the owner confirms the right to show logos.
 */
export default async function PublishersPage() {
  const t = await getTranslations("publishers");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");

  return (
    <>
      <PageHero
        number="05"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="spines"
        caption={t("caption")}
        sticker={{
          name: "globe",
          width: 130,
          rotate: 6,
          className: "-bottom-10 -left-10",
        }}
      />

      <section className="pb-28">
        <div className="shell">
          <div className="rule" />
          <ol className="mt-4">
            {business.publishers.map((name, i) => (
              <li
                key={name}
                className="toc-row border-b border-charcoal/15 py-8"
                data-reveal
              >
                <span className="annot text-oxblood">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="heading-1 text-forest">{name}</span>
                <span className="leader" aria-hidden="true" />
                <span className="annot text-muted">{t("textbooks")}</span>
              </li>
            ))}
            <li
              className="grid gap-6 border-b border-charcoal/15 py-10 md:grid-cols-12 md:items-center"
              data-reveal
            >
              <span className="annot text-oxblood md:col-span-1">
                {String(business.publishers.length + 1).padStart(2, "0")}
              </span>
              <div className="md:col-span-7">
                <p className="heading-2 text-forest">{t("others")}</p>
                <p className="mt-3 max-w-[420px] body-6 text-muted">
                  {t("othersBody")}
                </p>
              </div>
              <div className="md:col-span-4 md:justify-self-end">
                <WhatsAppButton href={shopWhatsApp(wa("general"))}>
                  {c("askWhatsApp")}
                </WhatsAppButton>
              </div>
            </li>
          </ol>
          <p className="mt-10 annot text-muted">{t("note")}</p>
        </div>
      </section>
    </>
  );
}
