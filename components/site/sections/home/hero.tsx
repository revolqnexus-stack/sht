import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";

import { HeroVideo } from "../../hero-video.client";
import { Sticker } from "../../sticker";
import { ARROW, HandNote, Label, Print, Stamp } from "../../ui";

/**
 * Hero. The shop's brand film plays first, full length and untouched: no
 * overlay, no filter, no text on the picture. The headline, actions and cover
 * lines follow directly below on the canvas.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const a = await getTranslations("annot");
  const { value, count } = business.googleRating;
  const locale = (await getLocale()) as AppLocale;

  const coverLines = [
    { href: "/shop", label: t("cover1") },
    { href: "/notebooks", label: t("cover2") },
    { href: "/schools", label: t("cover3") },
  ];

  return (
    <>
      {/* Starts below the fixed nav so nothing sits on the picture. */}
      <section
        aria-label={t("filmLabel")}
        className="px-3 pt-[84px] md:px-4 md:pt-[96px]"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-charcoal md:aspect-auto md:h-[calc(100svh-112px)]">
          <Image
            src="/video/hero-poster.webp"
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
          <HeroVideo
            poster="/video/hero-poster.webp"
            soundOn={t("soundOn")}
            soundOff={t("soundOff")}
          />
        </div>
      </section>

      <section className="relative overflow-x-clip pt-12 pb-10 md:pt-20 md:pb-14">
        <div className="shell grid items-center gap-y-14 lg:grid-cols-12 lg:gap-x-10">
          <div className="relative z-10 lg:col-span-7">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 annot text-muted">
              <span className="text-oxblood">{t("kicker")}</span>
              <span className="h-px w-8 bg-charcoal/25" aria-hidden="true" />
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
                  {t("line2")}{" "}
                  <span className="text-oxblood">{t("highlight")}</span>
                </span>
              </span>
              <span className="rise">
                <span style={{ "--i": 2 } as React.CSSProperties}>
                  {t("line3")}
                </span>
              </span>
            </h1>

            <p className="mt-8 max-w-[480px] body-1 text-muted">{t("sub")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/#kit-finder" className="btn btn-forest button-md">
                {t("parent")}
                {ARROW}
              </Link>
              <Link href="/#enquire" className="btn btn-line button-md">
                {t("school")}
                {ARROW}
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-4">
              <span className="font-serif text-4xl leading-none text-forest">
                {value.toFixed(1)}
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
            className="relative mx-auto aspect-[5/6] w-full max-w-[480px] lg:col-span-5 lg:mr-0"
            aria-hidden="true"
          >
            <Print
              photo="oldBooks"
              locale={locale}
              sizes="(min-width: 1024px) 340px, 64vw"
              rotate={2}
              caption={t("fig1")}
              number={`${a("fig")} 1`}
              className="!absolute top-0 right-0 w-[66%]"
            />
            <Print
              photo="notes"
              locale={locale}
              sizes="(min-width: 1024px) 240px, 46vw"
              rotate={-4}
              ratio="1 / 1"
              caption={t("fig2")}
              number={`${a("fig")} 2`}
              className="!absolute bottom-[4%] left-0 w-[46%]"
            />
            <Sticker
              name="fountain-pen"
              width={140}
              rotate={-36}
              depth={0.6}
              drag
              className="bottom-[22%] left-[38%] z-20 !w-[20%]"
            />
            <Sticker
              name="pushpin"
              width={44}
              rotate={6}
              className="bottom-[46%] left-[18%] z-20 !w-[7%]"
            />
            <Stamp
              rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
              centre="BOOKS"
              size={120}
              rotate={-12}
              className="absolute -top-6 left-[14%] z-20 w-[22%] max-w-[120px]"
            />
            <Label
              rotate={-3}
              className="absolute top-[36%] -left-2 z-20 hidden sm:inline-flex"
            >
              {t("label1")}
            </Label>
            <Label
              brass
              rotate={4}
              className="absolute right-[6%] bottom-[1%] z-20"
            >
              {t("label2")}
            </Label>
            <div className="hero-seal absolute right-[-3%] bottom-[22%] z-20 flex size-24 flex-col items-center justify-center rounded-full bg-oxblood text-ivory md:size-28">
              <span className="font-serif text-3xl leading-none md:text-4xl">
                {value.toFixed(1)}
              </span>
              <span className="mt-1 text-[9px] tracking-[0.25em] text-brass">
                ★★★★★
              </span>
            </div>
            <HandNote
              rotate={-6}
              className="absolute top-[72%] left-[50%] z-20 hidden sm:block"
            >
              {t("note")}
            </HandNote>
          </div>

          <nav
            aria-label={t("coverLabel")}
            className="border-t border-charcoal/20 lg:col-span-12"
          >
            <ol className="grid md:grid-cols-3">
              {coverLines.map((c, i) => (
                <li
                  key={c.href}
                  className="border-b border-charcoal/15 md:border-b-0 md:not-first:border-l md:not-first:pl-6"
                >
                  <Link
                    href={c.href}
                    className="cover-line group flex min-h-14 items-baseline gap-4 py-4"
                  >
                    <span className="annot text-oxblood">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-lg leading-snug text-forest md:text-xl">
                      {c.label}
                    </span>
                    <span
                      className="arrow ml-auto text-forest"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
    </>
  );
}
