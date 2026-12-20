import { getLocale, getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";

import { Sticker } from "../../sticker";
import { ARROW, Drawn, HandNote, Label, Print, Stamp } from "../../ui";

/**
 * Hero (R8.1, R8.2), "The Art of Learning". An asymmetrical spread: the
 * headline column on the left with deliberate negative space, and a composed
 * still life on the right (two mounted prints, the fountain pen laid across
 * them, a stamp, a pin and archival labels). Nothing floats at random.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const locale = (await getLocale()) as AppLocale;
  const { value, count } = business.googleRating;

  return (
    <section className="relative overflow-x-clip pt-32 pb-20 md:pt-40 md:pb-16 md:pb-20">
      <div className="shell grid items-center gap-y-16 lg:grid-cols-12 lg:gap-x-10">
        {/* Text column */}
        <div className="relative z-10 lg:col-span-7">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 annot text-muted">
            <span className="text-oxblood">{t("kicker")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("place")}</span>
          </p>

          <h1 className="mt-8 display text-forest">
            <span className="rise">
              <span style={{ "--i": 0 } as React.CSSProperties}>
                {t("line1")}
              </span>
            </span>
            <span className="rise">
              <span style={{ "--i": 1 } as React.CSSProperties}>
                {t("line2")} <Drawn>{t("highlight")}</Drawn>
              </span>
            </span>
            <span className="rise">
              <span
                className="text-oxblood"
                style={{ "--i": 2 } as React.CSSProperties}
              >
                {t("line3")}
              </span>
            </span>
          </h1>

          <p className="mt-8 max-w-[460px] body-1 text-muted">{t("sub")}</p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/#kit-finder" className="btn btn-forest button-md">
              {t("parent")}
              {ARROW}
            </Link>
            <Link href="/schools" className="btn btn-line button-md">
              {t("school")}
              {ARROW}
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-4">
            <span className="font-serif text-4xl leading-none text-forest">
              <span data-count={value} data-decimals="1">
                {value.toFixed(1)}
              </span>
            </span>
            <span className="flex flex-col gap-1">
              <span
                className="text-sm tracking-[0.2em] text-brass"
                aria-hidden="true"
              >
                ★★★★★
              </span>
              <span className="annot text-muted">
                {t("rating")} · {t("reviews", { count })}
              </span>
            </span>
          </div>
        </div>

        {/* Still life */}
        <div
          className="relative mx-auto aspect-[5/6] w-full max-w-[500px] lg:col-span-5 lg:mr-0"
          aria-hidden="true"
        >
          <Print
            photo="oldBooks"
            locale={locale}
            sizes="(min-width: 1024px) 380px, 66vw"
            rotate={2}
            caption={t("fig1")}
            number="Fig. 1"
            preload
            className="!absolute top-0 right-0 w-[68%]"
          />
          <Print
            photo="readingLight"
            locale={locale}
            sizes="(min-width: 1024px) 260px, 46vw"
            rotate={-4}
            ratio="1 / 1"
            caption={t("fig2")}
            number="Fig. 2"
            className="!absolute bottom-[4%] left-0 w-[46%]"
          />

          <Sticker
            name="fountain-pen"
            width={150}
            rotate={-38}
            depth={0.6}
            drag
            className="bottom-[30%] left-[33%] z-20 !w-[19%]"
          />
          <Sticker
            name="pushpin"
            width={44}
            rotate={6}
            className="bottom-[44%] left-[19%] z-20 !w-[7%]"
          />
          <Stamp
            rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
            centre="BOOKS"
            size={128}
            rotate={-12}
            className="absolute -top-6 left-[18%] z-20 w-[22%] max-w-[128px]"
          />
          <Label
            rotate={-3}
            className="absolute top-[34%] -left-2 z-20 hidden sm:inline-flex"
          >
            {t("label1")}
          </Label>
          <Label
            brass
            rotate={4}
            className="absolute right-[6%] bottom-[2%] z-20"
          >
            {t("label2")}
          </Label>
          <HandNote
            rotate={-6}
            className="absolute top-[64%] right-[2%] z-20 hidden sm:block"
          >
            {t("note")}
          </HandNote>
        </div>
      </div>
    </section>
  );
}
