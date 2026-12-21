"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** True when the visitor allows motion and is not saving data. */
function canPlay(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  const slow =
    Boolean(conn?.saveData) || /(^|-)2g$/.test(conn?.effectiveType ?? "");
  return !reduced && !slow;
}
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The brand film, played as is: full length, looping, no overlay or filter.
 * Browsers only autoplay muted video, so it starts muted with a sound toggle.
 * With reduced motion or data saver it starts paused on the poster with
 * native controls, so the visitor can still choose to play it.
 */
export function HeroVideo({
  poster,
  soundOn,
  soundOff,
}: {
  poster: string;
  soundOn: string;
  soundOff: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const auto = useSyncExternalStore(subscribe, canPlay, () => false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!auto || !v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [auto]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) void v.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 size-full object-cover"
        poster={poster}
        autoPlay={auto}
        muted
        loop
        playsInline
        controls={!auto}
        preload={auto ? "auto" : "none"}
      >
        <source
          src="/video/brand-film-720.mp4"
          type="video/mp4"
          media="(max-width: 767px)"
        />
        <source src="/video/brand-film.mp4" type="video/mp4" />
        <track
          kind="captions"
          src="/video/brand-film.vtt"
          srcLang="en"
          label="English"
        />
      </video>
      {auto && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!muted}
          className="absolute right-4 bottom-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal/60 px-4 text-sm font-medium text-ivory backdrop-blur transition-colors duration-300 hover:bg-charcoal/80 md:right-8 md:bottom-8"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor" />
            {muted ? (
              <path
                d="M11 6l4 4M15 6l-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ) : (
              <path
                d="M11 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
            )}
          </svg>
          {muted ? soundOn : soundOff}
        </button>
      )}
    </>
  );
}
