"use client";

import { useEffect, useState } from "react";

import type { Review } from "@/lib/config/reviews";

/**
 * Review cards that advance every 7 seconds. Pauses on hover and focus, and
 * never auto-advances under reduced motion.
 */
export function ReviewCarousel({
  reviews,
  labels,
}: {
  reviews: Review[];
  labels: { prev: string; next: string; goTo: string };
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (paused || reduced || reviews.length < 2) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % reviews.length),
      7000,
    );
    return () => clearInterval(id);
  }, [paused, reviews.length]);

  const go = (i: number) => setActive((i + reviews.length) % reviews.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <ul
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${active * 100}%)` }}
          aria-live="polite"
        >
          {reviews.map((r, i) => (
            <li
              key={`${r.author}-${i}`}
              className="w-full shrink-0"
              aria-hidden={i !== active}
            >
              <figure className="border-l border-brass pl-8">
                <span
                  className="text-sm tracking-[0.2em] text-brass"
                  aria-label={`${r.rating}/5`}
                >
                  {"★".repeat(r.rating)}
                </span>
                <blockquote className="mt-4 heading-4 text-forest">
                  “{r.text}”
                </blockquote>
                <figcaption className="mt-6 annot text-muted">
                  {r.author} · {r.date}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label={labels.prev}
          className="nav-tool flex size-11 items-center justify-center rounded-full"
        >
          ←
        </button>
        <span className="annot text-muted" aria-hidden="true">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(reviews.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={labels.next}
          className="nav-tool flex size-11 items-center justify-center rounded-full"
        >
          →
        </button>
        <span className="sr-only">
          {labels.goTo.replace("{n}", String(active + 1))}
        </span>
      </div>
    </div>
  );
}
