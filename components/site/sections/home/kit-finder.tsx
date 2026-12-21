import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import type { AppLocale } from "@/lib/i18n/routing";
import { photos } from "@/lib/images";

import { shopWhatsApp } from "./shared";
import { HandNote, WhatsAppButton } from "../../ui";

/**
 * Kit finder (R8.3, A5). A photograph bleeds off the left edge; the library
 * index card overlaps its right edge. No school kits yet, so the card is the
 * empty state with a prefilled WhatsApp message.
 */
export async function KitFinder() {
  const t = await getTranslations("home.kit");
  const wa = await getTranslations("whatsapp");
  const a = await getTranslations("annot");
  const locale = (await getLocale()) as AppLocale;
  const photo = photos.classroom;

  return (
    <section
      id="kit-finder"
      aria-labelledby="kit-title"
      className="relative scroll-mt-24 overflow-x-clip py-16 md:py-24"
    >
      <div className="grid items-center lg:grid-cols-12">
        <div
          className="bleed-photo relative aspect-[16/10] lg:col-span-6 lg:aspect-auto lg:h-[min(680px,88svh)]"
          data-reveal
        >
          <Image
            src={photo.src}
            alt={photo.alt[locale]}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <span className="absolute bottom-4 left-5 z-10 annot text-ivory/85 md:left-10">
            § 01 — {t("eyebrow")}
          </span>
        </div>

        <div
          className="relative z-10 -mt-16 px-5 sm:px-10 lg:col-span-6 lg:mt-0 lg:-ml-32 lg:pr-[max(40px,calc((100vw-1240px)/2+40px))] lg:pl-0"
          data-reveal
        >
          <div className="index-card relative px-6 pt-6 pb-16 md:px-10">
            <div className="flex h-10 items-start justify-between">
              <span className="annot text-oxblood">{t("cardHead")}</span>
              <span className="annot text-muted">{a("no")} 001</span>
            </div>
            <h2 id="kit-title" className="mt-6 heading-1 text-forest">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-[440px] body-3 text-muted">{t("body")}</p>
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 font-mono text-sm leading-8">
              <dt className="text-muted">{t("school")}</dt>
              <dd className="font-hand text-2xl leading-8 text-charcoal/70">
                {t("schoolHint")}
              </dd>
              <dt className="text-muted">{t("class")}</dt>
              <dd className="font-hand text-2xl leading-8 text-charcoal/70">
                {t("classHint")}
              </dd>
              <dt className="text-muted">{t("status")}</dt>
              <dd className="text-charcoal">{t("statusValue")}</dd>
            </dl>
            <div className="mt-8">
              <WhatsAppButton href={shopWhatsApp(wa("kitEnquiry"))}>
                {t("cta")}
              </WhatsAppButton>
            </div>
            <span className="punch" aria-hidden="true" />
            <HandNote
              rotate={-6}
              className="absolute right-6 bottom-6 hidden sm:block"
            >
              {t("note")}
            </HandNote>
          </div>
        </div>
      </div>
    </section>
  );
}
