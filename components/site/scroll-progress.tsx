"use client";

import { useEffect, useRef } from "react";

/**
 * Thin highlighter progress bar (R4.4). Browsers with scroll-driven
 * animations run it in CSS (`.scroll-progress` in globals.css). Others get a
 * passive scroll listener that sets the same scale, one update per frame.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline: scroll()")) return;
    const el = bar.current;
    if (!el) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      el.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    // Decorative: the scrollbar already conveys position to assistive tech.
    <div ref={bar} className="scroll-progress" aria-hidden="true" />
  );
}
