import { getLocale, getTranslations } from "next-intl/server";

import type { AppLocale } from "@/lib/i18n/routing";
import { photos, type PhotoName } from "@/lib/images";

import { shopWhatsApp } from "./shared";
import { ContentsIndex } from "../../contents-index.client";
import { RunningHead } from "../../ui";

const SHELVES: { key: string; photo: PhotoName }[] = [
  { key: "exam", photo: "openBooks" },
  { key: "textbooks", photo: "colourStack" },
  { key: "english", photo: "notes" },
  { key: "novels", photo: "coffeeBook" },
  { key: "notebooks", photo: "notebookPen" },
  { key: "stationery", photo: "stationery" },
];

/**
 * Categories (R8.8), set as the catalogue's table of contents. Each row opens
 * WhatsApp with the category prefilled; the plate on the right follows the
 * row under the pointer.
 */
export async function Shelves({ number = "02" }: { number?: string }) {
  const t = await getTranslations("home.shelves");
  const shop = await getTranslations("shop");
  const a = await getTranslations("annot");
  const locale = (await getLocale()) as AppLocale;

  return (
    <section
      aria-labelledby="shelves-title"
      className="relative py-16 md:py-24"
    >
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div
          className="mt-10 mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14"
          data-reveal
        >
          <h2
            id="shelves-title"
            className="max-w-[620px] heading-1 text-forest"
          >
            {t("title")}
          </h2>
          <p className="max-w-[300px] body-6 text-muted">{t("note")}</p>
        </div>
        <div data-reveal>
          <ContentsIndex
            enquire={shop("enquire")}
            entries={SHELVES.map(({ key, photo }, i) => ({
              title: t(key),
              href: shopWhatsApp(shop("ask", { category: t(key) })),
              photo: { src: photos[photo].src, alt: photos[photo].alt[locale] },
              plate: `${a("plate")} ${String(i + 1).padStart(2, "0")}`,
            }))}
          />
        </div>
      </div>
    </section>
  );
}
