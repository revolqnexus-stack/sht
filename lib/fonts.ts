import localFont from "next/font/local";

/**
 * Self-hosted fonts ("The Art of Learning" identity). Files live in
 * app/fonts and come from Fontsource (`pnpm fonts:sync`), so builds never
 * fetch from Google Fonts.
 *
 * - Fraunces: editorial display serif (headlines), optical size axis.
 * - Geist: contemporary grotesk (interface and body).
 * - Geist Mono: tiny archival annotations, numbering, labels.
 * - Caveat: occasional handwritten notes.
 *
 * Latin Extended subsets (needed for ₹) are separate families with a
 * unicode-range, listed first in the stacks, so they download only when a
 * page uses those characters. They set `adjustFontFallback: false`, because
 * a generated fallback face has no unicode-range and would capture every
 * character. next/font requires literal values, so ranges are inline.
 */

export const fraunces = localFont({
  src: "../app/fonts/fraunces-latin-opsz-normal.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const frauncesExt = localFont({
  src: "../app/fonts/fraunces-latin-ext-opsz-normal.woff2",
  weight: "100 900",
  variable: "--font-fraunces-ext",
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

export const geist = localFont({
  src: "../app/fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});

export const geistExt = localFont({
  src: "../app/fonts/geist-latin-ext-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist-ext",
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

export const geistMono = localFont({
  src: "../app/fonts/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

/** Handwritten accents only. Never preloaded. */
export const caveat = localFont({
  src: "../app/fonts/caveat-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

/**
 * Telugu (R2.4). Declared with a plain @font-face in globals.css and served
 * from public/fonts, because next/font preloads per importing layout and
 * cannot limit the preload to the te locale. The te layout preloads this URL.
 */
export const TELUGU_FONT_URL = "/fonts/noto-sans-telugu-5.3.1.woff2";

/** All font CSS variables, for the <html> className. */
export const fontVariables = [
  fraunces,
  frauncesExt,
  geist,
  geistExt,
  geistMono,
  caveat,
]
  .map((font) => font.variable)
  .join(" ");
