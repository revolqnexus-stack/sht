import { getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { reviews, type Review } from "@/lib/config/reviews";

import { ReviewCarousel } from "./review-carousel.client";
import { Sticker } from "./sticker";
import { ARROW, RunningHead } from "./ui";

function GoogleG({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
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

/** Brass star row; the last star fills partially for ratings like 4.4. */
export function Stars({
  rating,
  className = "text-2xl",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex gap-1.5 ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative text-charcoal/15">
            ★
            <span
              className="absolute inset-0 overflow-hidden text-brass"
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
 * Google reviews: the rating panel and a review carousel. Real reviews come
 * from lib/config/reviews.ts (A8: none are invented). Outside production the
 * carousel shows clearly marked TODO_CONTENT cards so the layout can be
 * reviewed; in production it hides until real reviews are added.
 */
export async function GoogleReviews({ number = "05" }: { number?: string }) {
  const t = await getTranslations("reviews");
  const { value, count } = business.googleRating;
  // Vercel production only; local builds and previews show the placeholders.
  const isProduction = process.env.VERCEL_ENV === "production";
  const shown: Review[] =
    reviews.length > 0
      ? reviews
      : isProduction
        ? []
        : Array.from({ length: 5 }, () => ({
            author: "TODO_CONTENT",
            rating: 5 as const,
            date: "—",
            text: t("placeholder"),
          }));

  return (
    <section
      aria-labelledby="reviews-title"
      className="relative overflow-x-clip bg-ivory-2/70 py-16 md:py-24"
    >
      <div className="shell">
        <RunningHead
          number={number}
          title={t("eyebrow")}
          id="reviews-title"
          aside="Google"
        />
        <div
          className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center"
          data-reveal
        >
          <div className="flex flex-wrap items-end gap-x-8 gap-y-4 lg:col-span-7">
            <span className="font-serif text-[6.5rem] leading-[0.8] tracking-[-0.05em] text-forest md:text-[9rem]">
              <span data-count={value} data-decimals="1">
                {value.toFixed(1)}
              </span>
            </span>
            <span className="mb-1 flex flex-col gap-3">
              <Stars rating={value} />
              <span className="flex items-center gap-2">
                <GoogleG className="size-5" />
                <span className="title-2 text-charcoal">
                  {t("count", { count })}
                </span>
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <a
              href={directionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-forest button-md"
            >
              {t("viewAll")}
              {ARROW}
            </a>
            <a
              href={directionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line button-md"
            >
              {t("write")}
            </a>
          </div>
        </div>

        <div className="relative mt-12" data-reveal>
          {shown.length > 0 ? (
            <ReviewCarousel
              reviews={shown}
              labels={{
                prev: t("prev"),
                next: t("next"),
                goTo: t.raw("goTo") as string,
              }}
            />
          ) : (
            <blockquote className="max-w-[720px] border-l border-brass pl-8">
              <p className="heading-3 text-forest">{t("pull")}</p>
              <footer className="mt-5 annot text-muted">{t("pullNote")}</footer>
            </blockquote>
          )}
          <Sticker
            name="thumbs-up"
            width={110}
            rotate={10}
            depth={0.6}
            drag
            className="-top-24 right-2 hidden lg:block"
          />
        </div>
      </div>
    </section>
  );
}
