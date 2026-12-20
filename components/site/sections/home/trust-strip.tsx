import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";

/**
 * The colophon band: a slow serif marquee on forest, then three facts from
 * the brief set like a book's imprint page (rating, publishers, delivery).
 */
export async function TrustStrip() {
  const t = await getTranslations("home.trust");
  const m = await getTranslations("home.marquee");
  const words = (["a", "b", "c", "d", "e"] as const).map((k) => m(k));

  const row = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {words.map((word) => (
        <li key={word} className="flex items-center">
          <span className="px-8 heading-2 whitespace-nowrap text-ivory md:px-12">
            {word}
          </span>
          <svg
            viewBox="0 0 12 12"
            className="size-3 text-brass"
            aria-hidden="true"
          >
            <path d="M6 0l2 6-2 6-2-6z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  const facts = [
    {
      k: t("ratingLabel"),
      v: t("rating", { rating: business.googleRating.value }),
      s: t("reviews", { count: business.googleRating.count }),
    },
    { k: t("publishers"), v: t("publishersList"), s: t("publishersNote") },
    { k: t("delivery"), v: t("deliveryBody"), s: t("deliveryNote") },
  ];

  return (
    <>
      <div className="marquee bg-forest py-7 md:py-9">
        <div className="marquee-track">
          {row(false)}
          {row(true)}
        </div>
      </div>

      <section className="pt-16 pb-24" data-reveal>
        <dl className="shell grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-charcoal/15">
          {facts.map((f, i) => (
            <div key={f.k} className="md:px-10 md:first:pl-0 md:last:pr-0">
              <dt className="flex gap-3 annot text-muted">
                <span className="text-oxblood">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {f.k}
              </dt>
              <dd className="mt-4 heading-3 text-forest">{f.v}</dd>
              <dd className="mt-2 body-6 text-muted">{f.s}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
