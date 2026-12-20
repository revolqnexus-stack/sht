import { getLocale, getTranslations } from "next-intl/server";

import type { AppLocale } from "@/lib/i18n/routing";
import type { PhotoName } from "@/lib/images";

import { shopWhatsApp } from "./shared";
import { Print, RunningHead } from "../../ui";

const SHELVES: { key: string; photo: PhotoName; rotate: number }[] = [
  { key: "exam", photo: "openBooks", rotate: -1.5 },
  { key: "textbooks", photo: "colourStack", rotate: 1 },
  { key: "english", photo: "notes", rotate: -1 },
  { key: "novels", photo: "coffeeBook", rotate: 1.5 },
  { key: "notebooks", photo: "notebookPen", rotate: -1 },
  { key: "stationery", photo: "stationery", rotate: 1 },
];

/**
 * Categories (R8.8): the retail lines from the brief, as a catalogue plate.
 * Each entry opens WhatsApp with the category prefilled.
 */
export async function Shelves({ number = "02" }: { number?: string }) {
  const t = await getTranslations("home.shelves");
  const shop = await getTranslations("shop");
  const locale = (await getLocale()) as AppLocale;

  return (
    <section
      aria-labelledby="shelves-title"
      className="relative overflow-x-clip pb-16 md:pb-20"
    >
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div
          className="mt-10 flex flex-wrap items-end justify-between gap-6"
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

        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-3 md:gap-x-10 md:gap-y-20">
          {SHELVES.map(({ key, photo, rotate }, i) => (
            <li
              key={key}
              data-reveal
              className={i % 3 === 1 ? "md:translate-y-12" : undefined}
            >
              <a
                href={shopWhatsApp(shop("ask", { category: t(key) }))}
                target="_blank"
                rel="noopener noreferrer"
                className="showcase group block"
              >
                <Print
                  photo={photo}
                  locale={locale}
                  sizes="(min-width: 768px) 30vw, 45vw"
                  rotate={rotate}
                  number={`Pl. ${String(i + 1).padStart(2, "0")}`}
                />
                <h3 className="mt-6 heading-4 text-forest">{t(key)}</h3>
                <span className="mt-2 block annot text-oxblood">
                  {shop("enquire")}{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
