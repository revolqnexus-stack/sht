import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";

import { HeroVideo } from "../../hero-video.client";
import { ARROW } from "../../ui";

/**
 * Hero. The shop's brand film plays first, full length and untouched: no
 * overlay, no filter, no text on the picture. The headline, actions and cover
 * lines follow directly below on the canvas.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const { value, count } = business.googleRating;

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

      <section className="relative pt-12 pb-10 md:pt-20 md:pb-14">
        <div className="shell">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 annot text-muted">
            <span className="text-oxblood">{t("kicker")}</span>
            <span className="h-px w-8 bg-charcoal/25" aria-hidden="true" />
            <span>{t("place")}</span>
          </p>

          <h1 className="mt-8 max-w-[1100px] display-xl text-forest">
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

          <div className="mt-8 grid gap-8 md:mt-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="max-w-[460px] body-3 text-muted">{t("sub")}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/#kit-finder" className="btn btn-forest button-md">
                  {t("parent")}
                  {ARROW}
                </Link>
                <Link href="/#enquire" className="btn btn-line button-md">
                  {t("school")}
                  {ARROW}
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-3 lg:col-span-3 lg:col-start-10 lg:justify-self-end">
              <span className="font-serif text-5xl leading-none text-forest">
                {value.toFixed(1)}
              </span>
              <span className="flex flex-col">
                <span
                  className="text-xs tracking-[0.25em] text-brass"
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

          <nav
            aria-label={t("coverLabel")}
            className="mt-10 border-t border-charcoal/20 md:mt-12"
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
