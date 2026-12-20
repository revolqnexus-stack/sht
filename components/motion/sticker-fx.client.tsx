"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Page-wide motion for the sticker collage. Server markup is complete and
 * visible without it; this only adds:
 * - `.fx` on <html>, which enables the hidden-before-reveal CSS states
 * - `[data-reveal]` sections rising in once (IntersectionObserver)
 * - `[data-words]` words inking in one by one as they cross 60% of the viewport
 * - `[data-count]` numbers counting up once
 * - `[data-depth]` stickers drifting with the pointer and scroll (rAF throttled)
 * - `[data-drag]` stickers that can be picked up and moved
 */
export function StickerFx() {
  // Lives in the site layout; rescan the page after each navigation.
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const cleanups: Array<() => void> = [];

    if (reduced) {
      document
        .querySelectorAll("[data-words] .word")
        .forEach((w) => w.classList.add("is-on"));
      return;
    }
    root.classList.add("fx");
    cleanups.push(() => root.classList.remove("fx"));

    // Section reveals.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document
      .querySelectorAll("[data-reveal], [data-stagger], [data-fill]")
      .forEach((el) => reveal.observe(el));
    cleanups.push(() => reveal.disconnect());

    // Word by word ink.
    const words = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-on");
            words.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    document
      .querySelectorAll("[data-words] .word")
      .forEach((w) => words.observe(w));
    cleanups.push(() => words.disconnect());

    // Count up.
    const counts = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        counts.unobserve(e.target);
        const el = e.target as HTMLElement;
        const to = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / 1200, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = (to * eased).toFixed(decimals);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    document
      .querySelectorAll("[data-count]")
      .forEach((el) => counts.observe(el));
    cleanups.push(() => counts.disconnect());

    // Parallax: pointer offset plus a little scroll drift, one rAF per frame.
    const floaters = Array.from(
      document.querySelectorAll<HTMLElement>("[data-depth]"),
    );
    let mx = 0;
    let my = 0;
    let queued = false;
    const paint = () => {
      queued = false;
      const vh = window.innerHeight;
      for (const el of floaters) {
        const d = Number(el.dataset.depth);
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const fromCenter = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty("--px", `${(mx * d * 18).toFixed(1)}px`);
        el.style.setProperty(
          "--py",
          `${(my * d * 18 + fromCenter * d * -40).toFixed(1)}px`,
        );
      }
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener("scroll", queue, { passive: true });
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    queue();
    cleanups.push(() => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("pointermove", onMove);
    });

    // Drag, mouse and trackpad only so touch scrolling is never captured.
    let z = 30;
    const draggables = fine
      ? document.querySelectorAll<HTMLElement>("[data-drag]")
      : [];
    draggables.forEach((el) => {
      let sx = 0;
      let sy = 0;
      let gx = 0;
      let gy = 0;
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        sx = e.clientX - gx;
        sy = e.clientY - gy;
        el.style.zIndex = String(++z);
        el.classList.add("is-held");
      };
      const move = (e: PointerEvent) => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        gx = e.clientX - sx;
        gy = e.clientY - sy;
        el.style.setProperty("--gx", `${gx}px`);
        el.style.setProperty("--gy", `${gy}px`);
      };
      const up = (e: PointerEvent) => {
        if (el.hasPointerCapture(e.pointerId))
          el.releasePointerCapture(e.pointerId);
        el.classList.remove("is-held");
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      cleanups.push(() => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, [pathname]);

  return null;
}
