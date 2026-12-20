import { getLocale, getTranslations } from "next-intl/server";

import { GoogleReviews } from "@/components/site/google-reviews";
import { PhoneIcon, WhatsAppIcon } from "@/components/site/icons";
import { Faq, PageHero, PageSection } from "@/components/site/page-parts";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { Visit } from "@/components/site/sections/home/visit";
import { business } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * Contact and visit (R15.3). WhatsApp first; the callback form waits until
 * enquiries are in scope.
 */
export default async function ContactPage() {
  const t = await getTranslations("contact");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");
  const locale = (await getLocale()) as AppLocale;
  const phone = formatIndianMobile(business.phoneE164) ?? "";
  const hours = groupHours(business.hours, locale);

  const card =
    "info-card flex h-full flex-col gap-3 rounded-3xl border border-ink/10 bg-[#fffdf7] p-8";

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "phone-hands",
            width: 220,
            rotate: -6,
            className: "right-[4%] bottom-6 hidden md:block",
          },
          {
            name: "speech-dots",
            width: 120,
            rotate: 8,
            className: "top-40 right-[28%] hidden lg:block",
          },
        ]}
      />

      <section className="bg-paper px-6 py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          <a
            href={shopWhatsApp(wa("general"))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${card} border-2 border-ink-deep bg-whatsapp text-ink-deep`}
            data-reveal
          >
            <WhatsAppIcon width={32} height={32} />
            <span className="heading-5">{t("cards.wa")}</span>
            <span className="body-6">{t("cards.waBody")}</span>
            <span className="mt-auto title-2">{phone}</span>
          </a>
          <a href={`tel:${business.phoneE164}`} className={card} data-reveal>
            <PhoneIcon width={32} height={32} />
            <span className="heading-5">{t("cards.call")}</span>
            <span className="body-6 text-neutral-700">
              {t("cards.callBody")}
            </span>
            <span className="mt-auto title-2">{phone}</span>
          </a>
          <div className={card} data-reveal>
            <span className="heading-5">{t("cards.hours")}</span>
            <dl className="flex flex-col gap-2">
              {hours.map((row) => (
                <div key={row.days}>
                  <dt className="body-4">{row.days}</dt>
                  {row.slots.map((slot) => (
                    <dd key={slot} className="body-6 text-neutral-700">
                      {slot}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <Visit />

      <PageSection id="contact-faq" title={c("faqTitle")} tone="paper-2">
        <Faq
          items={[1, 2, 3, 4].map((n) => ({
            q: t(`faq.q${n}`),
            a: t(`faq.a${n}`),
          }))}
        />
      </PageSection>

      <GoogleReviews />
    </>
  );
}
