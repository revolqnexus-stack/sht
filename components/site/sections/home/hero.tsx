import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";

import { Sticker } from "../../sticker";

/**
 * Hero (R8.1, R8.2). Headline is server HTML; lines rise out of a CSS mask at
 * first paint, and a highlighter swipes under the key phrase. Two doors lead
 * parents to the kit finder and schools to the schools section.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const s = await getTranslations("home.stamps");

  const door =
    "press group flex min-h-24 flex-1 flex-col justify-center rounded-2xl border-2 border-ink-deep px-6 py-4";

  return (
    <section className="ruled relative overflow-x-clip pt-28 pb-16 md:pt-40 md:pb-24">
      {/* Collage. Decorative; drift and drag come from sticker-fx. */}
      <Sticker
        name="books"
        width={300}
        rotate={-4}
        depth={0.6}
        drag
        preload
        className="top-24 -right-16 md:top-16 md:right-4"
      />
      <Sticker
        name="fountain-pen"
        width={150}
        rotate={18}
        depth={1.1}
        drag
        className="right-[34%] bottom-6 hidden md:block"
      />
      <Sticker
        name="magnifier"
        width={120}
        rotate={-14}
        depth={0.9}
        drag
        className="top-[58%] right-6 hidden lg:block"
      />
      <Sticker
        name="pushpin"
        width={60}
        rotate={8}
        depth={0.4}
        className="top-6 left-[46%] hidden md:block"
      />
      <Sticker
        name="wax-seal"
        width={120}
        rotate={-10}
        depth={0.8}
        drag
        className="right-[24%] -bottom-6 md:right-[18%]"
      />
      <Sticker
        name="hourglass"
        width={90}
        rotate={9}
        depth={1.3}
        drag
        className="top-[30%] right-[30%] hidden xl:block"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 md:pl-32">
        <p className="caption-3 tracking-widest text-margin-red uppercase">
          {t("kicker")}
        </p>

        <h1 className="mt-4 max-w-[680px] heading-1">
          <span className="rise">
            <span style={{ "--i": 0 } as React.CSSProperties}>
              {t("line1")}
            </span>
          </span>
          <span className="rise">
            <span style={{ "--i": 1 } as React.CSSProperties}>
              {t("line2")} <span className="hl">{t("highlight")}</span>
            </span>
          </span>
          <span className="rise">
            <span style={{ "--i": 2 } as React.CSSProperties}>
              {t("line3")}
            </span>
          </span>
        </h1>

        <p className="mt-6 max-w-[560px] body-3 text-neutral-700 md:text-lg md:leading-7">
          {t("sub")}
        </p>

        <div className="mt-8 flex max-w-[560px] flex-col gap-4 sm:flex-row">
          <Link
            href="/#kit-finder"
            className={`${door} bg-highlight text-ink-deep`}
          >
            <span className="heading-6">{t("parent")}</span>
            <span className="body-6">{t("parentSub")}</span>
          </Link>
          <Link href="/#schools" className={`${door} bg-ink text-paper`}>
            <span className="heading-6">{t("school")}</span>
            <span className="body-6">{t("schoolSub")}</span>
          </Link>
        </div>

        <p className="mt-6 flex items-baseline gap-2">
          <span className="heading-5" aria-hidden="true">
            <span data-count={business.googleRating.value} data-decimals="1">
              {business.googleRating.value.toFixed(1)}
            </span>
            ★
          </span>
          <span className="sr-only">{business.googleRating.value}</span>
          <span className="body-5">
            {t("rating")} ·{" "}
            {t("reviews", { count: business.googleRating.count })}
          </span>
        </p>

        <ul className="mt-8 flex flex-wrap gap-4 text-margin-red">
          <li
            className="stamp caption-3"
            style={{ "--r": "-6deg" } as React.CSSProperties}
          >
            {s("schoolSupply")}
          </li>
          <li
            className="stamp caption-3"
            style={{ "--r": "3deg" } as React.CSSProperties}
          >
            {s("customNotebooks")}
          </li>
          <li
            className="stamp caption-3"
            style={{ "--r": "-3deg" } as React.CSSProperties}
          >
            {s("homeDelivery")}
          </li>
        </ul>
      </div>
    </section>
  );
}
