import { getLocale, getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";

import { Deckle } from "./dividers";
import { EnquiryForm, type EnquiryFormText } from "./enquiry-form.client";
import { PhoneIcon } from "./icons";
import { OpenBadge } from "./open-badge.client";
import { Sticker } from "./sticker";
import { RunningHead, Stamp } from "./ui";

/** Shared form text, translated on the server. */
export async function enquiryFormText(): Promise<EnquiryFormText> {
  const t = await getTranslations("form");
  return {
    whoLegend: t("whoLegend"),
    who: {
      parent: t("who.parent"),
      school: t("who.school"),
      other: t("who.other"),
    },
    name: t("name"),
    phone: t("phone"),
    phoneHint: t("phoneHint"),
    school: t("school"),
    classes: t("classes"),
    need: t("need"),
    needHint: t("needHint"),
    submit: t("submit"),
    required: t("required"),
    invalidPhone: t("invalidPhone"),
    privacy: t("privacy"),
    sent: t("sent"),
    message: {
      greeting: t("message.greeting"),
      who: {
        parent: t("message.who.parent"),
        school: t("message.who.school"),
        other: t("message.who.other"),
      },
      name: t("message.name"),
      phone: t("message.phone"),
      school: t("message.school"),
      classes: t("message.classes"),
      need: t("message.need"),
    },
  };
}

/** CTA form on forest: details on the left, the WhatsApp form on the right. */
export async function EnquirySection({
  number,
  defaultWho = "parent",
}: {
  number: string;
  defaultWho?: "parent" | "school" | "other";
}) {
  const t = await getTranslations("home.form");
  const hours = await getTranslations("hours");
  const locale = (await getLocale()) as AppLocale;
  const text = await enquiryFormText();
  const phone = formatIndianMobile(business.phoneE164) ?? "";

  return (
    <section
      id="enquire"
      aria-labelledby="enquire-title"
      className="scroll-mt-24"
    >
      <Deckle />
      <div className="on-dark relative overflow-x-clip bg-forest py-16 text-ivory md:py-24">
        <div className="shell">
          <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
          <div className="mt-10 grid gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-5" data-reveal>
              <h2 id="enquire-title" className="heading-1">
                {t("title")}
              </h2>
              <p className="mt-5 max-w-[420px] body-3 text-mist">{t("body")}</p>
              <div className="mt-8 flex flex-col gap-4">
                <OpenBadge
                  week={business.hours}
                  locale={locale}
                  tone="dark"
                  text={{
                    open: hours("open"),
                    closingSoon: hours("closingSoon"),
                    closed: hours("closed"),
                    opensAt: hours.raw("opensAt") as string,
                    closesAt: hours.raw("closesAt") as string,
                  }}
                />
                <a
                  href={`tel:${business.phoneE164}`}
                  className="link-rule self-start button-md text-brass"
                >
                  <PhoneIcon width={16} height={16} />
                  {t("or")} {phone}
                </a>
              </div>
              <div
                className="relative mt-10 hidden h-48 lg:block"
                aria-hidden="true"
              >
                <Sticker
                  name="typewriter"
                  width={210}
                  rotate={-4}
                  className="bottom-0 left-0"
                />
                <Stamp
                  rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
                  centre="REPLY"
                  size={110}
                  rotate={12}
                  className="absolute top-0 left-56 !text-brass !mix-blend-normal"
                />
              </div>
            </div>
            <div
              className="rounded-3xl border border-ivory/10 bg-ivory/[0.04] p-6 md:p-10 lg:col-span-7"
              data-reveal
            >
              <EnquiryForm
                phone={business.whatsappE164}
                text={text}
                defaultWho={defaultWho}
              />
            </div>
          </div>
        </div>
      </div>
      <Deckle edge="bottom" />
    </section>
  );
}
