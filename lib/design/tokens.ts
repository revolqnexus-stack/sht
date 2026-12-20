/**
 * Colour tokens ("The Art of Learning" identity). Source of truth for
 * app/[locale]/globals.css; a unit test checks the CSS matches these values
 * and that every pair below meets its WCAG contrast minimum.
 */
export const colors = {
  ivory: "#F4F0E6",
  "ivory-2": "#EAE3D2",
  forest: "#19372F",
  oxblood: "#783B43",
  brick: "#B65346",
  brass: "#AD956A",
  charcoal: "#292925",
  muted: "#66655F",
  mist: "#B2B9AF",
} as const;

export type ContrastPair = {
  fg: string;
  bg: string;
  /** 4.5 for normal text, 3 for large text (≥24px, or ≥18.66px bold) and marks. */
  min: 4.5 | 3;
  use: string;
};

/** Text-on-background pairs used by the site. */
export const contrastPairs: ContrastPair[] = [
  { fg: colors.charcoal, bg: colors.ivory, min: 4.5, use: "body text" },
  {
    fg: colors.charcoal,
    bg: colors["ivory-2"],
    min: 4.5,
    use: "text on index cards",
  },
  { fg: colors.muted, bg: colors.ivory, min: 4.5, use: "secondary text" },
  {
    fg: colors.muted,
    bg: colors["ivory-2"],
    min: 4.5,
    use: "secondary text on cards",
  },
  { fg: colors.forest, bg: colors.ivory, min: 4.5, use: "headings, links" },
  {
    fg: colors.oxblood,
    bg: colors.ivory,
    min: 4.5,
    use: "accent headings, labels",
  },
  {
    fg: colors.ivory,
    bg: colors.forest,
    min: 4.5,
    use: "primary button, dark sections",
  },
  {
    fg: colors.mist,
    bg: colors.forest,
    min: 4.5,
    use: "secondary text on forest",
  },
  { fg: colors.ivory, bg: colors.oxblood, min: 4.5, use: "oxblood button" },
  {
    fg: colors.brass,
    bg: colors.forest,
    min: 3,
    use: "large accents and marks on forest",
  },
  {
    fg: colors.brick,
    bg: colors.ivory,
    min: 3,
    use: "stamps and large marks only",
  },
  { fg: colors.charcoal, bg: colors.brass, min: 4.5, use: "labels on brass" },
];
