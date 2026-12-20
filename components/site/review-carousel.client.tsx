"use client";

import { useEffect, useState } from "react";

import type { Review } from "@/lib/config/reviews";

/**
 * Review cards that advance every 6 seconds. Pauses on hover and focus, and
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
      6000,
    );
    return () => clearInterval(id);
  }, [paused, reviews.length]);

  const go = (i: number) => setActive((i + reviews.length) % reviews.length);

  return (
    <div
      className="w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-3xl">
        <ul
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${active * 100}%)` }}
          aria-live="polite"
        >
          {reviews.map((r, i) => (
            <li
              key={`${r.author}-${i}`}
              className="w-full shrink-0 px-1"
              aria-hidden={i !== active}
            >
              <figure className="rounded-3xl border border-ink/10 bg-[#fffdf7] p-8 text-left shadow-[0_10px_20px_rgb(18_28_64/0.08)] md:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <figcaption className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-full bg-ink heading-6 text-paper">
                      {r.author.charAt(0).toUpperCase()}
                    </span>
                    <span>
                      <span className="block title-2">{r.author}</span>
                      <span className="block body-6 text-neutral-600">
                        {r.date}
                      </span>
                    </span>
                  </figcaption>
                  <span
                    className="text-xl text-[#fbbc04]"
                    aria-label={`${r.rating}/5`}
                  >
                    {"★".repeat(r.rating)}
                  </span>
                </div>
                <blockquote className="relative mt-6 pl-6 body-3 text-ink before:absolute before:-top-2 before:left-0 before:font-heading before:text-4xl before:text-margin-red/40 before:content-['“'] md:text-lg md:leading-7">
                  {r.text}
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label={labels.prev}
          className="flex size-11 items-center justify-center rounded-full border border-ink/20 transition-colors duration-300 hover:bg-ink hover:text-paper"
        >
          ←
        </button>
        {reviews.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={labels.goTo.replace("{n}", String(i + 1))}
            aria-current={i === active}
            className={`h-3 rounded-full border-2 border-ink transition-[width,background-color] duration-300 ${
              i === active ? "w-8 bg-ink" : "w-3"
            }`}
          />
        ))}
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={labels.next}
          className="flex size-11 items-center justify-center rounded-full border border-ink/20 transition-colors duration-300 hover:bg-ink hover:text-paper"
        >
          →
        </button>
      </div>
    </div>
  );
}
