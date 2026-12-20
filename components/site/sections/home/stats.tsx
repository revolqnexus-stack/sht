import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { publishers } from "@/lib/config/publishers";

import { Deckle } from "../../dividers";

/** Four figures on oxblood, each counting up on reveal. All from the brief or the site's own lists. */
export async function Stats() {
  const t = await getTranslations("home.stats");
  const daysOpen = business.hours.filter((d) => d.length > 0).length;

  const items = [
    {
      value: business.googleRating.value,
      decimals: 1,
      suffix: "★",
      label: t("rating"),
    },
    {
      value: business.googleRating.count,
      decimals: 0,
      suffix: "",
      label: t("reviews"),
    },
    { value: daysOpen, decimals: 0, suffix: "", label: t("days") },
    {
      value: publishers.length,
      decimals: 0,
      suffix: "+",
      label: t("publishers"),
    },
  ];

  return (
    <section aria-label={t("title")}>
      <Deckle tone="oxblood" />
      <div className="bg-oxblood text-ivory">
        <dl
          className="shell grid grid-cols-2 gap-y-10 py-14 md:grid-cols-4 md:py-16"
          data-stagger
        >
          {items.map((it, i) => (
            <div
              key={it.label}
              className={`flex flex-col gap-3 px-2 md:px-8 ${i > 0 ? "md:border-l md:border-ivory/20" : ""} ${i % 2 ? "border-l border-ivory/20 pl-6 md:pl-8" : ""}`}
            >
              <dd className="order-1 font-serif text-5xl leading-none tracking-[-0.03em] md:text-6xl">
                <span data-count={it.value} data-decimals={it.decimals}>
                  {it.value.toFixed(it.decimals)}
                </span>
                <span className="ml-1 text-3xl text-brass md:text-4xl">
                  {it.suffix}
                </span>
              </dd>
              <dt className="order-2 annot text-ivory/70">{it.label}</dt>
            </div>
          ))}
        </dl>
      </div>
      <Deckle tone="oxblood" edge="bottom" />
    </section>
  );
}
