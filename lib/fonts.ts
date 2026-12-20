import localFont from "next/font/local";

/**
 * Self-hosted fonts (design §4, R2.4). Files live in app/fonts and come from
 * Fontsource (`pnpm fonts:sync`), so builds never fetch from Google Fonts.
 *
 * Each script subset is its own family with a `unicode-range`. Stacks list the
 * narrow subsets first, so a browser downloads a subset only when the page
 * contains its characters (for example ₹, which is in latin-ext). Subset
 * families set `adjustFontFallback: false`, because a generated fallback face
 * has no unicode-range and would capture every character before the main
 * family. The main Latin families keep the metric-adjusted fallback for CLS.
 *
 * next/font requires literal values, so the ranges are written inline. They
 * match the Fontsource latin-ext and telugu subsets.
 */

export const poppins = localFont({
  src: [
    { path: "../app/fonts/poppins-latin-700-normal.woff2", weight: "700" },
    { path: "../app/fonts/poppins-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export const poppinsExt = localFont({
  src: [
    { path: "../app/fonts/poppins-latin-ext-700-normal.woff2", weight: "700" },
    { path: "../app/fonts/poppins-latin-ext-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-poppins-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const inter = localFont({
  src: "../app/fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const interExt = localFont({
  src: "../app/fonts/inter-latin-ext-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

/**
 * Telugu (R2.4). Declared with a plain @font-face in app/globals.css and
 * served from public/fonts, because next/font preloads per importing layout
 * and cannot limit the preload to the te locale. The te layout preloads this
 * URL. The version in the file name allows immutable caching (next.config.ts).
 */
export const TELUGU_FONT_URL = "/fonts/noto-sans-telugu-5.3.1.woff2";

/** Handwritten accents only. Never preloaded. */
export const caveat = localFont({
  src: "../app/fonts/caveat-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

/** All font CSS variables, for the <html> className. */
export const fontVariables = [poppins, poppinsExt, inter, interExt, caveat]
  .map((font) => font.variable)
  .join(" ");
