import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { WhatsAppIcon } from "@/components/site/icons";
import { PageHero, PageSection, Steps } from "@/components/site/page-parts";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { stickers, type StickerName } from "@/lib/stickers";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("shop.meta");
  return { title: t("title"), description: t("description") };
}

const CATEGORIES: { key: string; art: StickerName; rotate: number }[] = [
  { key: "books", art: "books", rotate: -3 },
  { key: "gov", art: "globe", rotate: 2 },
  { key: "stationery", art: "fountain-pen", rotate: -2 },
  { key: "notebooks", art: "note-lined", rotate: 3 },
];

/**
 * Shop (A4). The v1 catalogue: four categories, each with a WhatsApp enquiry.
 * Product listings from the database replace the "coming" note once the
 * catalogue migration and admin land.
 */
export default async function ShopPage() {
  const t = await getTranslations("shop");
  const c = await getTranslations("pageCommon");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        stickers={[
          {
            name: "magnifier-big",
            width: 220,
            rotate: -10,
            className: "-right-6 bottom-4 hidden md:block",
          },
          {
            name: "pushpin",
            width: 60,
            rotate: 12,
            className: "top-40 right-[30%] hidden lg:block",
          },
        ]}
      />

      <section
        aria-label={t("eyebrow")}
        className="relative overflow-x-clip bg-paper px-6 py-16 md:py-24"
      >
        <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2">
          {CATEGORIES.map(({ key, art, rotate }) => {
            const img = stickers[art];
            const name = t(`categories.${key}`);
            return (
              <li key={key} data-reveal>
                <a
                  href={shopWhatsApp(t("ask", { category: name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="category-card group relative flex h-full min-h-64 flex-col justify-between overflow-hidden rounded-3xl border-2 border-ink-deep bg-[#fffdf7] p-8"
                >
                  <Image
                    src={img.src}
                    width={img.width}
                    height={img.height}
                    alt=""
                    sizes="200px"
                    className="category-art pointer-events-none absolute -right-6 -bottom-6 h-auto w-40 md:w-48"
                    style={{ "--r": `${rotate}deg` } as React.CSSProperties}
                  />
                  <div className="relative max-w-[70%]">
                    <h2 className="heading-4">{name}</h2>
                    <p className="mt-3 body-6 text-neutral-700">
                      {t(`categories.${key}Body`)}
                    </p>
                  </div>
                  <span className="button-sm relative mt-8 inline-flex items-center gap-2 self-start rounded-full bg-whatsapp px-4 py-2 text-ink-deep">
                    <WhatsAppIcon width={16} height={16} />
                    {c("askWhatsApp")}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mx-auto mt-10 max-w-6xl body-5 text-neutral-600">
          {t("soon")}
        </p>
      </section>

      <PageSection id="shop-how" title={c("howTitle")} tone="ruled">
        <Steps
          steps={[1, 2, 3].map((n) => ({
            title: t(`steps.s${n}`),
            body: t(`steps.s${n}Body`),
          }))}
        />
      </PageSection>
    </>
  );
}
