"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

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
 * Hero background film: muted, looping, inline. The poster is server HTML and
 * paints first; the video only loads when the visitor allows motion and is
 * not saving data, and pauses when it scrolls out of view.
 */
export function HeroVideo({ poster }: { poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const enabled = useSyncExternalStore(subscribe, canPlay, () => false);

  useEffect(() => {
    const v = ref.current;
    if (!enabled || !v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <video
      ref={ref}
      className="hero-video absolute inset-0 size-full object-cover"
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
    >
      <source
        src="/video/hero-loop-720.mp4"
        type="video/mp4"
        media="(max-width: 767px)"
      />
      <source src="/video/hero-loop-1280.webm" type="video/webm" />
      <source src="/video/hero-loop-1280.mp4" type="video/mp4" />
    </video>
  );
}

/** "Watch the film" button and a full-screen player for the brand film (with sound). */
export function FilmButton({ label, close }: { label: string; close: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialog.current?.showModal();
    void video.current?.play().catch(() => {});
  };
  const shut = () => {
    video.current?.pause();
    dialog.current?.close();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="film-btn group inline-flex min-h-11 items-center gap-3 text-sm font-medium text-ivory"
      >
        <span className="flex size-11 items-center justify-center rounded-full border border-ivory/40 transition-colors duration-300 group-hover:border-brass group-hover:bg-brass group-hover:text-charcoal">
          <svg viewBox="0 0 12 12" className="ml-0.5 size-3" aria-hidden="true">
            <path d="M2 1l9 5-9 5z" fill="currentColor" />
          </svg>
        </span>
        {label}
      </button>
      <dialog
        ref={dialog}
        onClose={() => video.current?.pause()}
        className="film-dialog m-auto w-[min(1100px,92vw)] bg-transparent p-0 backdrop:bg-charcoal/90"
      >
        <video
          ref={video}
          src="/video/brand-film.mp4"
          poster="/video/hero-poster.webp"
          controls
          playsInline
          preload="none"
          className="aspect-video w-full rounded-lg bg-black"
        >
          <track
            kind="captions"
            src="/video/brand-film.vtt"
            srcLang="en"
            label="English"
            default
          />
        </video>
        <button
          type="button"
          onClick={shut}
          className="btn btn-ivory mt-4 ml-auto flex button-md"
        >
          {close}
        </button>
      </dialog>
    </>
  );
}
