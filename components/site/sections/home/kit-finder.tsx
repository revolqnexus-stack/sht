import { getTranslations } from "next-intl/server";

import { shopWhatsApp } from "./shared";
import { Sticker } from "../../sticker";
import { HandNote, RunningHead, WhatsAppButton } from "../../ui";

/**
 * Kit finder (R8.3, A5). No school kits yet, so this is the empty state,
 * set as a library index card with a prefilled WhatsApp message.
 */
export async function KitFinder() {
  const t = await getTranslations("home.kit");
  const wa = await getTranslations("whatsapp");

  return (
    <section
      id="kit-finder"
      aria-labelledby="kit-title"
      className="relative scroll-mt-28 overflow-x-clip pb-16 md:pb-20"
    >
      <div className="shell">
        <RunningHead number="01" title={t("eyebrow")} aside={t("aside")} />
        <div
          className="mt-10 grid items-center gap-12 md:grid-cols-12"
          data-reveal
        >
          <div className="md:col-span-5">
            <h2 id="kit-title" className="heading-1 text-forest">
              {t("title")}
            </h2>
            <p className="mt-6 max-w-[420px] body-3 text-muted">{t("body")}</p>
          </div>

          <div className="relative md:col-span-6 md:col-start-7">
            <div className="index-card relative mx-auto max-w-[520px] px-7 pt-6 pb-16 md:px-10">
              <div className="flex h-10 items-start justify-between">
                <span className="annot text-oxblood">{t("cardHead")}</span>
                <span className="annot text-muted">No. 001</span>
              </div>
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
            </div>
            <Sticker
              name="magnifier-hand"
              width={160}
              rotate={8}
              depth={0.5}
              drag
              className="-right-4 -bottom-10 md:-right-12"
            />
            <HandNote
              rotate={-5}
              className="absolute -bottom-8 left-4 hidden md:block"
            >
              {t("note")}
            </HandNote>
          </div>
        </div>
      </div>
    </section>
  );
}
