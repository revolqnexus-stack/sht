import { getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";

/**
 * Trust strip (R8.4) and the marquee band. Every claim comes from the brief:
 * rating, publishers named as examples, delivery to schools and homes.
 */
export async function TrustStrip() {
  const t = await getTranslations("home.trust");
  const m = await getTranslations("home.marquee");
  const words = (["a", "b", "c", "d", "e"] as const).map((k) => m(k));

  const marqueeRow = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center gap-8 pr-8"
      aria-hidden={hidden || undefined}
    >
      {words.map((word) => (
        <li key={word} className="flex items-center gap-8">
          <span className="heading-4 whitespace-nowrap">{word}</span>
          <span className="text-highlight" aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="marquee bg-ink-deep py-4 text-paper">
        <div className="marquee-track">
          {marqueeRow(false)}
          {marqueeRow(true)}
        </div>
      </div>

      <section className="px-4 py-12" data-reveal>
        <dl className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
          <div>
            <dt className="caption-3 tracking-widest text-margin-red uppercase">
              Google
            </dt>
            <dd className="mt-2">
              <a
                href={directionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="heading-5 underline decoration-highlight decoration-4 underline-offset-4"
              >
                {t("rating", { rating: business.googleRating.value })}
              </a>
              <p className="body-6 text-neutral-700">
                {t("reviews", { count: business.googleRating.count })}
              </p>
            </dd>
          </div>
          <div>
            <dt className="caption-3 tracking-widest text-margin-red uppercase">
              {t("publishers")}
            </dt>
            <dd className="mt-2 heading-6">{t("publishersList")}</dd>
          </div>
          <div>
            <dt className="caption-3 tracking-widest text-margin-red uppercase">
              {t("delivery")}
            </dt>
            <dd className="mt-2 heading-6">{t("deliveryBody")}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
