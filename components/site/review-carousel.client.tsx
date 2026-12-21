"use client";

import { useEffect, useRef, useState } from "react";

import type { Review } from "@/lib/config/reviews";

/**
 * Google review carousel: three cards across on desktop, one on mobile.
 * Advances every 6 seconds, pauses on hover and focus, never auto-advances
 * under reduced motion. Swipe and arrow keys work.
 */
export function ReviewCarousel({
  reviews,
  labels,
}: {
  reviews: Review[];
  labels: { prev: string; next: string; goTo: string; region: string };
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(1);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setPerView(mq.matches ? 3 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const pages = Math.max(1, reviews.length - perView + 1);
  const index = Math.min(active, pages - 1);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (paused || reduced || pages < 2) return;
    const id = setInterval(() => setActive((i) => (i + 1) % pages), 6000);
    return () => clearInterval(id);
  }, [paused, pages]);

  const go = (i: number) => setActive((i + pages) % pages);

  const root = useRef<HTMLDivElement>(null);
  const goRef = useRef(go);
  const indexRef = useRef(index);
  useEffect(() => {
    goRef.current = go;
    indexRef.current = index;
  });

  // Pause on hover/focus and swipe on touch, attached directly so the
  // wrapper stays a plain region (controls are the buttons below).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pause = () => setPaused(true);
    const resume = () => setPaused(false);
    const down = (e: TouchEvent) =>
      (startX.current = e.touches[0]?.clientX ?? null);
    const up = (e: TouchEvent) => {
      const end = e.changedTouches[0]?.clientX;
      if (
        startX.current !== null &&
        end !== undefined &&
        Math.abs(end - startX.current) > 40
      ) {
        goRef.current(indexRef.current + (end < startX.current ? 1 : -1));
      }
      startX.current = null;
    };
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", resume);
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchend", up);
    return () => {
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", resume);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchend", up);
    };
  }, []);

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
    >
      <div className="-mx-3 overflow-hidden">
        <ul
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${(index * 100) / perView}%)` }}
        >
          {reviews.map((r, i) => (
            <li
              key={`${r.author}-${i}`}
              className="w-full shrink-0 px-3 lg:w-1/3"
              aria-hidden={i < index || i >= index + perView}
            >
              <figure className="review-card flex h-full flex-col rounded-2xl border border-charcoal/10 bg-[#fbf8f1] p-7">
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm tracking-[0.18em] text-brass"
                    aria-label={`${r.rating}/5`}
                  >
                    {"★".repeat(r.rating)}
                  </span>
                  <span className="annot text-muted">{r.date}</span>
                </div>
                <blockquote className="mt-5 flex-1 font-serif text-lg leading-relaxed text-forest">
                  “{r.text}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-charcoal/10 pt-5">
                  <span className="flex size-10 items-center justify-center rounded-full bg-forest font-serif text-ivory">
                    {r.author.charAt(0).toUpperCase()}
                  </span>
                  <span className="title-2 text-charcoal">{r.author}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      {pages > 1 && (
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={labels.prev}
            className="nav-tool flex size-11 items-center justify-center rounded-full"
          >
            ←
          </button>
          <div className="flex gap-2">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={labels.goTo.replace("{n}", String(i + 1))}
                aria-current={i === index}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${
                  i === index
                    ? "w-8 bg-forest"
                    : "w-3 bg-charcoal/20 hover:bg-charcoal/40"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={labels.next}
            className="nav-tool flex size-11 items-center justify-center rounded-full"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
