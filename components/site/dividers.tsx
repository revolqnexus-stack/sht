/**
 * Section separations. A torn deckle edge where a coloured band meets the
 * canvas, and the logo's rule-diamond-rule ornament between quieter sections.
 */

const TORN =
  "M0 18 L0 9 C 40 6, 70 12, 110 8 S 190 4, 230 9 S 300 14, 350 7 S 430 3, 470 9 S 540 13, 590 6 S 670 4, 720 10 S 800 13, 850 6 S 930 3, 980 9 S 1060 12, 1110 7 S 1190 5, 1240 10 S 1320 12, 1370 6 S 1440 8, 1440 8 L1440 18 Z";

/** Torn paper edge. `edge="top"` sits on top of a band; `bottom` hangs below it. */
export function Deckle({
  edge = "top",
  tone = "forest",
}: {
  edge?: "top" | "bottom";
  tone?: "forest" | "oxblood" | "card";
}) {
  const color =
    tone === "oxblood"
      ? "text-oxblood"
      : tone === "card"
        ? "text-ivory-2"
        : "text-forest";
  return (
    <svg
      viewBox="0 0 1440 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none relative z-10 -my-px block h-2 w-full md:h-2.5 ${color} ${
        edge === "bottom" ? "rotate-180" : ""
      }`}
    >
      <path d={TORN} fill="currentColor" />
    </svg>
  );
}

/** Rule · diamond · rule, from the logo's lockup. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div
      className={`shell flex items-center gap-5 text-brass ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-current opacity-50" />
      <svg viewBox="0 0 40 12" className="h-3 w-10">
        <circle cx="4" cy="6" r="1.4" fill="currentColor" />
        <path d="M20 0l4 6-4 6-4-6z" fill="currentColor" />
        <circle cx="36" cy="6" r="1.4" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-50" />
    </div>
  );
}
