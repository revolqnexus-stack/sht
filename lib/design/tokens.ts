/**
 * Colour tokens (R2.1, design §4). Source of truth for app/[locale]/globals.css; a unit
 * test checks the CSS matches these values and that every pair below meets its
 * WCAG contrast minimum.
 */
export const colors = {
  paper: "#FAF5E9",
  "paper-2": "#F2EAD6",
  ink: "#1B2A5C",
  "ink-deep": "#121C40",
  highlight: "#FFD84D",
  "margin-red": "#D6453D",
  whatsapp: "#25D366",
} as const;

/** Neutral scale: ink mixed into paper (sRGB), 4% at 50 up to 96% at 900. */
export const neutral = {
  50: "#F1EDE3",
  100: "#E8E5DE",
  200: "#D6D5D2",
  300: "#B7B8BF",
  400: "#969AAA",
  500: "#747B94",
  600: "#596383",
  700: "#434F75",
  800: "#313E6A",
  900: "#243262",
} as const;

export type ContrastPair = {
  fg: string;
  bg: string;
  /** 4.5 for normal text, 3 for large text (≥24px, or ≥18.66px bold) and icons. */
  min: 4.5 | 3;
  use: string;
};

/** Text-on-background pairs used by the site (design §4). */
export const contrastPairs: ContrastPair[] = [
  { fg: colors.ink, bg: colors.paper, min: 4.5, use: "body text" },
  {
    fg: colors.ink,
    bg: colors["paper-2"],
    min: 4.5,
    use: "text on alt sections",
  },
  {
    fg: colors.paper,
    bg: colors["ink-deep"],
    min: 4.5,
    use: "inverse sections",
  },
  {
    fg: colors["ink-deep"],
    bg: colors.highlight,
    min: 4.5,
    use: "highlighter button",
  },
  {
    fg: colors["ink-deep"],
    bg: colors.whatsapp,
    min: 4.5,
    use: "WhatsApp button",
  },
  { fg: colors.paper, bg: colors.ink, min: 4.5, use: "primary button" },
  {
    fg: colors["margin-red"],
    bg: colors.paper,
    min: 3,
    use: "large text and icons only",
  },
  { fg: neutral[600], bg: colors.paper, min: 4.5, use: "secondary text" },
  {
    fg: neutral[600],
    bg: colors["paper-2"],
    min: 4.5,
    use: "secondary text on alt sections",
  },
];
