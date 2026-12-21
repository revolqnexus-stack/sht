import { getLocale, getTranslations } from "next-intl/server";

import { EnquirySection } from "@/components/site/enquiry-section";
import { PageHero } from "@/components/site/page-parts";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { publishers } from "@/lib/config/publishers";
import type { AppLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("publishers.meta");
  return pageMetadata({
    path: "/publishers",
    title: t("title"),
    description: t("description"),
  });
}

/**
 * Publishers, set as a numbered index. Names in type only, never logos or
 * "partners" (A7). Each entry opens WhatsApp with the publisher prefilled.
 */
export default async function PublishersPage() {
  const t = await getTranslations("publishers");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");
  const locale = (await getLocale()) as AppLocale;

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
      >
        <WhatsAppButton href={shopWhatsApp(wa("general"))}>
          {c("askWhatsApp")}
        </WhatsAppButton>
      </PageHero>

      <section className="pb-16 md:pb-20">
        <div className="shell">
          <div className="rule" />
          <ol className="mt-2 grid md:grid-cols-2 md:gap-x-12" data-stagger>
            {publishers.map((p, i) => (
              <li key={p.name}>
                <a
                  href={shopWhatsApp(`${wa("general")}${p.name}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-b border-charcoal/15 py-5 transition-colors duration-300 hover:bg-ivory-2/60"
                >
                  <span className="annot text-oxblood">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block heading-4 text-forest transition-transform duration-500 group-hover:translate-x-1">
                      {p.name}
                    </span>
                    <span className="mt-1 block annot text-muted">
                      {p.focus[locale]}
                    </span>
                  </span>
                  <span
                    className="text-forest opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-10 grid gap-6 rounded-2xl border border-dashed border-charcoal/25 p-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <p className="heading-3 text-forest">{t("others")}</p>
              <p className="mt-2 max-w-[520px] body-6 text-muted">
                {t("othersBody")}
              </p>
            </div>
            <div className="md:col-span-4 md:justify-self-end">
              <WhatsAppButton href={shopWhatsApp(wa("general"))}>
                {c("askWhatsApp")}
              </WhatsAppButton>
            </div>
          </div>
          <p className="mt-6 annot text-muted">{t("confirm")}</p>
        </div>
      </section>

      <EnquirySection number="05.1" />
    </>
  );
}
