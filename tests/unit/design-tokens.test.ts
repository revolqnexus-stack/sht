import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/design/contrast";
import { colors, contrastPairs, neutral } from "@/lib/design/tokens";

const css = readFileSync(
  join(process.cwd(), "app/[locale]/globals.css"),
  "utf8",
);

function cssVar(name: string): string | undefined {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(css);
  return match?.[1]?.toUpperCase();
}

describe("contrastRatio", () => {
  it("matches WCAG reference values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
    // White on WhatsApp green fails AA (R2.3).
    expect(contrastRatio("#FFFFFF", colors.whatsapp)).toBeLessThan(4.5);
  });

  it("is symmetric", () => {
    expect(contrastRatio(colors.ink, colors.paper)).toBe(
      contrastRatio(colors.paper, colors.ink),
    );
  });
});

describe("token contrast pairs (R2.2)", () => {
  it.each(contrastPairs)(
    "$fg on $bg meets $min:1 ($use)",
    ({ fg, bg, min }) => {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min);
    },
  );
});

describe("globals.css matches lib/design/tokens.ts", () => {
  it.each(Object.entries(colors))("--%s", (name, value) => {
    expect(cssVar(name)).toBe(value);
  });

  it.each(Object.entries(neutral))("--neutral-%s", (step, value) => {
    expect(cssVar(`neutral-${step}`)).toBe(value);
  });

  it("defines the fluid type steps with clamp()", () => {
    for (const step of ["-1", "0", "1", "2", "3", "4", "5", "6"]) {
      expect(css).toMatch(new RegExp(`--step-${step}:\\s*clamp\\(`));
    }
  });
});
