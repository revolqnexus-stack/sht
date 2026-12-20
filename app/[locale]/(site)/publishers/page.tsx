import { getTranslations } from "next-intl/server";

import { PageHero } from "@/components/site/page-parts";
import {
  shopWhatsApp,
  WhatsAppButton,
} from "@/components/site/sections/home/shared";
import { business } from "@/lib/config/business";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("publishers.meta");
  return { title: t("title"), description: t("description") };
}

/**
 * Publishers (R12 outline). Text wordmarks only, never logos or "partners"
 * (A7), until the owner confirms the right to show logos (Open Question 9).
 */
export default async function PublishersPage() {
  const t = await getTranslations("publishers");
  const c = await getTranslations("pageCommon");
  const wa = await getTranslations("whatsapp");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "globe",
            width: 180,
            rotate: 6,
            className: "right-[6%] bottom-8 hidden md:block",
          },
          {
            name: "magnifier",
            width: 110,
            rotate: -14,
            className: "top-40 right-[28%] hidden lg:block",
          },
        ]}
      />

      <section className="bg-paper px-6 py-16 md:py-24">
        <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {business.publishers.map((name, i) => (
            <li
              key={name}
              data-reveal
              className="note flex min-h-48 items-center justify-center rounded-3xl border-2 border-ink-deep bg-[#fffdf7] p-8"
              style={{ "--r": `${i % 2 ? 2 : -2}deg` } as React.CSSProperties}
            >
              <span className="heading-2">{name}</span>
            </li>
          ))}
          <li
            data-reveal
            className="flex min-h-48 flex-col justify-center gap-4 rounded-3xl border-2 border-dashed border-ink/30 p-8"
          >
            <span className="heading-5">{t("others")}</span>
            <span className="body-6 text-neutral-700">{t("othersBody")}</span>
            <WhatsAppButton href={shopWhatsApp(wa("general"))}>
              {c("askWhatsApp")}
            </WhatsAppButton>
          </li>
        </ul>
        <p className="caption-5 mx-auto mt-10 max-w-6xl text-neutral-600">
          {t("note")}
        </p>
      </section>
    </>
  );
}
