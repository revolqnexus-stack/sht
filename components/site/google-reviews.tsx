import { getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { reviews } from "@/lib/config/reviews";

import { ReviewCarousel } from "./review-carousel.client";
import { Sticker } from "./sticker";

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-10" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

/** Star row; the last star is filled partially for ratings like 4.4. */
export function Stars({
  rating,
  size = "text-3xl",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <span className={`inline-flex gap-1 ${size}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative text-ink/15">
            ★
            <span
              className="absolute inset-0 overflow-hidden text-[#fbbc04]"
              style={{ width: `${fill * 100}%` }}
            >
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Google reviews (French Toast `GoogleReviews`). Rating and count come from
 * the brief. Review cards appear only once real reviews are added to
 * lib/config/reviews.ts.
 */
export async function GoogleReviews() {
  const t = await getTranslations("reviews");
  const { value, count } = business.googleRating;

  return (
    <section
      aria-labelledby="reviews-title"
      className="relative overflow-x-clip bg-paper-2 px-6 py-20 md:py-28"
    >
      <Sticker
        name="thumbs-up"
        width={150}
        rotate={-10}
        depth={0.9}
        drag
        className="top-12 left-[6%] hidden md:block"
      />
      <Sticker
        name="speech-yellow"
        width={140}
        rotate={8}
        depth={1.1}
        drag
        className="right-[6%] bottom-12 hidden md:block"
      />

      <div
        className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center"
        data-reveal
      >
        <h2
          id="reviews-title"
          className="eyebrow caption-3 tracking-widest text-margin-red uppercase"
        >
          {t("eyebrow")}
        </h2>
        <GoogleG />
        <p className="flex flex-col items-center gap-3">
          <span className="font-heading text-7xl leading-none font-bold">
            <span data-count={value} data-decimals="1">
              {value.toFixed(1)}
            </span>
            <span className="sr-only"> {t("outOf")}</span>
          </span>
          <Stars rating={value} />
          <span className="title-2 text-neutral-700">
            {t("count", { count })}
          </span>
        </p>

        {reviews.length > 0 && (
          <ReviewCarousel
            reviews={reviews}
            labels={{
              prev: t("prev"),
              next: t("next"),
              goTo: t.raw("goTo") as string,
            }}
          />
        )}

        <a
          href={directionsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink-deep bg-paper px-6 py-3 button-md text-ink-deep transition-[transform,background-color,color] duration-300 hover:-translate-y-0.5 hover:bg-ink-deep hover:text-paper"
        >
          {t("viewAll")}
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      </div>
    </section>
  );
}
