import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { photos } from "@/lib/images";

import { Sticker } from "../../sticker";
import { ARROW, Stamp } from "../../ui";

/**
 * Hero, set as a magazine cover. A full-height photograph bleeds off the
 * right edge; an oversized headline runs across it. The headline is drawn
 * twice: forest on the canvas, and an ivory copy clipped to the photograph
 * (desktop), so the letters change colour exactly where they cross the image.
 * Cover lines on the left link into the page.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const locale = (await getLocale()) as AppLocale;
  const { value, count } = business.googleRating;
  const photo = photos.oldBooks;

  const lines = (
    <>
      <span className="rise">
        <span style={{ "--i": 0 } as React.CSSProperties}>{t("line1")}</span>
      </span>
      <span className="rise">
        <span style={{ "--i": 1 } as React.CSSProperties}>
          {t("line2")} {t("highlight")}
        </span>
      </span>
      <span className="rise">
        <span style={{ "--i": 2 } as React.CSSProperties}>{t("line3")}</span>
      </span>
    </>
  );

  const coverLines = [
    { href: "/shop", label: t("cover1") },
    { href: "/notebooks", label: t("cover2") },
    { href: "/schools", label: t("cover3") },
  ];

  return (
    <section className="hero relative flex flex-col overflow-x-clip lg:block lg:min-h-[100svh]">
      {/* Photograph: full bleed to the right edge on desktop. */}
      <div className="hero-photo relative order-2 mx-5 mt-10 aspect-[4/5] overflow-hidden sm:mx-10 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[58vw] lg:mx-0 lg:mt-0 lg:aspect-auto">
        <Image
          src={photo.src}
          alt={photo.alt[locale]}
          fill
          preload
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="hero-photo-img object-cover"
        />
        <span className="absolute right-4 bottom-4 z-10 annot text-ivory/80 lg:right-8 lg:bottom-8">
          Fig. 1 — {t("fig1")}
        </span>
        <div
          className="absolute top-4 right-4 z-10 flex size-24 flex-col items-center justify-center rounded-full bg-oxblood text-ivory lg:hidden"
          aria-hidden="true"
        >
          <span className="font-serif text-3xl leading-none">
            {value.toFixed(1)}
          </span>
          <span className="mt-1 text-[9px] tracking-[0.25em] text-brass">
            ★★★★★
          </span>
        </div>
      </div>

      <div className="shell relative order-1 pt-28 sm:pt-32 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-end lg:pt-32 lg:pb-14">
        {/* Masthead strip */}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 annot text-muted lg:absolute lg:top-32">
          <span className="text-oxblood">{t("kicker")}</span>
          <span className="h-px w-8 bg-charcoal/25" aria-hidden="true" />
          <span>{t("place")}</span>
        </p>

        {/* Headline, two layers */}
        <div className="relative mt-10 lg:mt-0">
          <h1 className="display-xl text-forest">{lines}</h1>
          <p
            className="hero-title-over pointer-events-none absolute inset-0 hidden display-xl text-ivory lg:block"
            aria-hidden="true"
          >
            {lines}
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:max-w-[56%] lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="max-w-[400px] body-3 text-muted">{t("sub")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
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

          <nav aria-label={t("coverLabel")}>
            <ol className="border-t border-charcoal/20">
              {coverLines.map((c, i) => (
                <li key={c.href} className="border-b border-charcoal/20">
                  <Link
                    href={c.href}
                    className="cover-line group flex min-h-14 items-baseline gap-4 py-3"
                  >
                    <span className="annot text-oxblood">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-xl leading-snug text-forest">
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
      </div>

      {/* Cover furniture (desktop): seal, stamp and the pen across the photo edge. */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        aria-hidden="true"
      >
        <div className="hero-seal absolute bottom-[12%] left-[calc(58vw+150px)] z-20 flex size-32 flex-col items-center justify-center rounded-full bg-oxblood text-ivory">
          <span className="font-serif text-4xl leading-none">
            {value.toFixed(1)}
          </span>
          <span className="mt-1 text-[10px] tracking-[0.3em] text-brass">
            ★★★★★
          </span>
          <span className="mt-1 annot !text-[9px] text-ivory/75">
            Google · {count}
          </span>
        </div>
        <Stamp
          rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
          centre="BOOKS"
          size={120}
          rotate={-12}
          className="absolute top-[30%] right-[6%] z-20 !text-ivory !opacity-90 !mix-blend-normal"
        />
        <Sticker
          name="fountain-pen"
          width={170}
          rotate={-32}
          className="bottom-[8%] left-[calc(58vw-36px)] z-20 !w-[150px]"
        />
      </div>

      <p className="sr-only">
        {t("rating")} {value} · {t("reviews", { count })}
      </p>
    </section>
  );
}
