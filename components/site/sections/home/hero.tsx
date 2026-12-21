import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";

import { FilmButton, HeroVideo } from "../../hero-video.client";
import { ARROW } from "../../ui";

/**
 * Hero: a full-bleed cinematic cover. The shop's brand film loops silently
 * behind an ivory headline; a forest veil keeps every line legible. Cover
 * lines run along the foot like a magazine, and the full film (with its title
 * card and sound) plays on request.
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
    <section className="hero-film on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden text-ivory">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Image
          src="/video/hero-poster.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="hero-video object-cover"
        />
        <HeroVideo poster="/video/hero-poster.webp" />
        <div className="hero-veil absolute inset-0" />
      </div>

      <div className="shell flex flex-1 flex-col pt-32 pb-8 md:pt-40 md:pb-10">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 annot text-ivory/75">
          <span className="text-brass">{t("kicker")}</span>
          <span className="h-px w-8 bg-ivory/30" aria-hidden="true" />
          <span>{t("place")}</span>
        </p>

        <div className="mt-auto pt-16">
          <h1 className="max-w-[1100px] display-xl">
            <span className="rise">
              <span style={{ "--i": 0 } as React.CSSProperties}>
                {t("line1")}
              </span>
            </span>
            <span className="rise">
              <span style={{ "--i": 1 } as React.CSSProperties}>
                {t("line2")}{" "}
                <span className="text-brass">{t("highlight")}</span>
              </span>
            </span>
            <span className="rise">
              <span style={{ "--i": 2 } as React.CSSProperties}>
                {t("line3")}
              </span>
            </span>
          </h1>

          <div className="mt-8 grid gap-8 md:mt-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="max-w-[440px] body-3 text-ivory/80">{t("sub")}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/#kit-finder" className="btn btn-ivory button-md">
                  {t("parent")}
                  {ARROW}
                </Link>
                <Link href="/#enquire" className="btn btn-line-ivory button-md">
                  {t("school")}
                  {ARROW}
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 lg:col-span-3 lg:col-start-7">
              <FilmButton label={t("film")} close={t("filmClose")} />
              <span className="flex items-center gap-3">
                <span className="font-serif text-4xl leading-none">
                  {value.toFixed(1)}
                </span>
                <span className="flex flex-col">
                  <span
                    className="text-xs tracking-[0.25em] text-brass"
                    aria-hidden="true"
                  >
                    ★★★★★
                  </span>
                  <span className="annot text-ivory/70">Google · {count}</span>
                </span>
              </span>
            </div>
          </div>
        </div>

        <nav
          aria-label={t("coverLabel")}
          className="mt-10 border-t border-ivory/20 md:mt-12"
        >
          <ol className="grid md:grid-cols-3">
            {coverLines.map((c, i) => (
              <li
                key={c.href}
                className="border-b border-ivory/15 md:border-b-0 md:not-first:border-l md:not-first:pl-6"
              >
                <Link
                  href={c.href}
                  className="cover-line group flex min-h-14 items-baseline gap-4 py-4"
                >
                  <span className="annot text-brass">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-lg leading-snug text-ivory md:text-xl">
                    {c.label}
                  </span>
                  <span className="arrow ml-auto text-ivory" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
