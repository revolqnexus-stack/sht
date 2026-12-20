import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { messageKeys } from "@/lib/i18n/keys";
import { langProps, localized, localizedJson } from "@/lib/i18n/localized";
import { otherLocale, routing } from "@/lib/i18n/routing";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import review from "@/messages/te.review.json";

const blank = fc.constantFrom("", " ", "  \n", null, undefined);
const text = fc.string({ minLength: 1 }).filter((s) => s.trim() !== "");

describe("localized (property 10)", () => {
  it("returns the Telugu value when it has text", () => {
    fc.assert(
      fc.property(fc.option(fc.string()), text, (enValue, teValue) => {
        const row = { title_en: enValue, title_te: teValue };
        expect(localized(row, "title", "te")).toEqual({
          value: teValue,
          lang: "te",
        });
      }),
    );
  });

  it("falls back to English, marked lang=en, when Telugu is blank", () => {
    fc.assert(
      fc.property(fc.string(), blank, (enValue, teValue) => {
        const row = { title_en: enValue, title_te: teValue };
        expect(localized(row, "title", "te")).toEqual({
          value: enValue,
          lang: "en",
        });
      }),
    );
  });

  it("always returns English on the English site", () => {
    fc.assert(
      fc.property(fc.string(), fc.option(fc.string()), (enValue, teValue) => {
        const row = { title_en: enValue, title_te: teValue };
        expect(localized(row, "title", "en")).toEqual({
          value: enValue,
          lang: "en",
        });
      }),
    );
  });

  it("applies the same rule to { en, te } JSON values", () => {
    fc.assert(
      fc.property(fc.string(), fc.option(fc.string()), (enValue, teValue) => {
        const fromJson = localizedJson({ en: enValue, te: teValue }, "te");
        const fromRow = localized({ v_en: enValue, v_te: teValue }, "v", "te");
        expect(fromJson).toEqual(fromRow);
      }),
    );
    expect(localizedJson(null, "te")).toEqual({ value: "", lang: "en" });
  });

  it("adds lang only when the value's language differs from the page", () => {
    expect(langProps({ value: "x", lang: "en" }, "te")).toEqual({ lang: "en" });
    expect(langProps({ value: "x", lang: "te" }, "te")).toEqual({});
    expect(langProps({ value: "x", lang: "en" }, "en")).toEqual({});
  });
});

describe("messages (property 11, R3.3)", () => {
  it("en and te have identical key sets", () => {
    expect(messageKeys(te)).toEqual(messageKeys(en));
  });

  it("has no empty strings", () => {
    for (const messages of [en, te]) {
      const empty = messageKeys(messages).filter((key) => {
        const value = key
          .split(".")
          .reduce<unknown>(
            (node, part) => (node as Record<string, unknown>)[part],
            messages,
          );
        return typeof value !== "string" || value.trim() === "";
      });
      expect(empty).toEqual([]);
    }
  });

  it("te.review.json only flags keys that exist in te.json", () => {
    const teKeys = new Set(messageKeys(te));
    const stale = review.needs_review.filter((key) => !teKeys.has(key));
    expect(stale).toEqual([]);
  });

  it("messageKeys finds every leaf of any nested object", () => {
    const leafTree = fc.letrec((tie) => ({
      node: fc.oneof(
        { depthSize: "small" },
        fc.string(),
        fc.dictionary(fc.stringMatching(/^[a-z]{1,6}$/), tie("node"), {
          minKeys: 1,
          maxKeys: 4,
        }),
      ),
    })).node;

    fc.assert(
      fc.property(
        fc.dictionary(fc.stringMatching(/^[a-z]{1,6}$/), leafTree, {
          minKeys: 1,
        }),
        (tree) => {
          const keys = messageKeys(tree);
          expect(new Set(keys).size).toBe(keys.length);
          for (const key of keys) {
            const leaf = key
              .split(".")
              .reduce<unknown>(
                (node, part) => (node as Record<string, unknown>)[part],
                tree,
              );
            expect(typeof leaf).toBe("string");
          }
        },
      ),
    );
  });
});

describe("routing (A1)", () => {
  it("is English by default with Telugu under a prefix", () => {
    expect(routing.locales).toEqual(["en", "te"]);
    expect(routing.defaultLocale).toBe("en");
    expect(routing.localePrefix).toBe("as-needed");
    expect(routing.localeDetection).toBe(false);
  });

  it("otherLocale swaps en and te", () => {
    expect(otherLocale("en")).toBe("te");
    expect(otherLocale("te")).toBe("en");
  });
});
