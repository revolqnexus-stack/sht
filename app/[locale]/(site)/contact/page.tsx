import { getTranslations } from "next-intl/server";

import { EnquirySection } from "@/components/site/enquiry-section";
import { GoogleReviews } from "@/components/site/google-reviews";
import { PhoneIcon, WhatsAppIcon } from "@/components/site/icons";
import { Faq, PageHero, PageSection } from "@/components/site/page-parts";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { Visit } from "@/components/site/sections/home/visit";
import { business } from "@/lib/config/business";
import { formatIndianMobile } from "@/lib/phone";
import { bookStoreJsonLd, jsonLdString } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact.meta");
  return pageMetadata({
    path: "/contact",
    title: t("title"),
    description: t("description"),
  });
}

/** Contact and visit (R15.3). WhatsApp first. */
export default async function ContactPage() {
  const t = await getTranslations("contact");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");
  const phone = formatIndianMobile(business.phoneE164) ?? "";

  const card =
    "lift index-card relative flex min-h-64 flex-col px-8 pt-6 pb-14";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(bookStoreJsonLd()) }}
      />
      <PageHero
        number="07"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="notes"
        caption={t("caption")}
        sticker={{
          name: "envelope",
          width: 130,
          rotate: -6,
          className: "-bottom-10 -left-10",
        }}
      />

      <section className="pb-24">
        <div className="shell grid gap-8 md:grid-cols-2">
          <a
            href={shopWhatsApp(wa("general"))}
            target="_blank"
            rel="noopener noreferrer"
            className={card}
            data-reveal
          >
            <span className="flex h-10 items-start justify-between">
              <span className="annot text-oxblood">{t("cards.wa")}</span>
              <WhatsAppIcon width={20} height={20} className="text-forest" />
            </span>
            <span className="mt-8 heading-2 text-forest">{phone}</span>
            <span className="mt-3 body-6 text-muted">{t("cards.waBody")}</span>
            <span className="punch" aria-hidden="true" />
          </a>
          <a href={`tel:${business.phoneE164}`} className={card} data-reveal>
            <span className="flex h-10 items-start justify-between">
              <span className="annot text-oxblood">{t("cards.call")}</span>
              <PhoneIcon width={20} height={20} className="text-forest" />
            </span>
            <span className="mt-8 heading-2 text-forest">{phone}</span>
            <span className="mt-3 body-6 text-muted">
              {t("cards.callBody")}
            </span>
            <span className="punch" aria-hidden="true" />
          </a>
        </div>
      </section>

      <EnquirySection number="07.1" />

      <Visit number="07.2" />

      <PageSection
        id="contact-faq"
        number="07.3"
        title={c("faqTitle")}
        tone="card"
      >
        <Faq
          items={[1, 2, 3, 4].map((n) => ({
            q: t(`faq.q${n}`),
            a: t(`faq.a${n}`),
          }))}
        />
      </PageSection>

      <GoogleReviews number="07.4" />
    </>
  );
}
