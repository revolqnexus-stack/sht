import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  cleanIsbn,
  isbn10CheckDigit,
  isbn10to13,
  isbn13CheckDigit,
  isValidIsbn10,
  isValidIsbn13,
  toIsbn13,
} from "@/lib/isbn";
import { formatINR, parseINR } from "@/lib/money";
import {
  formatIndianMobile,
  normalizeIndianMobile,
  toIndianE164,
} from "@/lib/phone";
import { isValidSlug, slugify, uniqueSlug } from "@/lib/slug";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

const digit = fc.constantFrom(..."0123456789");
const digits = (n: number) =>
  fc.array(digit, { minLength: n, maxLength: n }).map((d) => d.join(""));

/** 10-digit Indian mobile: starts 6–9. */
const mobile = fc
  .tuple(fc.constantFrom("6", "7", "8", "9"), digits(9))
  .map(([a, b]) => a + b);

/** The same number written the ways people actually type it. */
const formatted = fc
  .tuple(
    mobile,
    fc.constantFrom("", "0", "91", "+91", "+91 ", "+91-", "0091", "(+91) "),
    fc.constantFrom("", " ", "-", "."),
  )
  .map(([m, prefix, sep]) => ({
    m,
    text: `${prefix}${m.slice(0, 5)}${sep}${m.slice(5)}`,
  }));

describe("phone (property 5)", () => {
  it("round-trips any accepted formatting to +91 E.164", () => {
    fc.assert(
      fc.property(formatted, ({ m, text }) => {
        expect(toIndianE164(text)).toBe(`+91${m}`);
      }),
    );
  });

  it("rejects numbers that do not start with 6–9", () => {
    fc.assert(
      fc.property(
        fc.constantFrom("0", "1", "2", "3", "4", "5"),
        digits(9),
        (a, b) => {
          expect(toIndianE164(a + b)).toBeNull();
        },
      ),
    );
  });

  it("rejects wrong lengths and stray characters", () => {
    for (const bad of [
      "",
      "98480",
      "984801819",
      "984801819300",
      "+92 98480 18193",
      "98480a18193",
      "+91 +91 9848018193",
    ]) {
      expect(normalizeIndianMobile(bad)).toBeNull();
    }
  });

  it("handles the shop number from the brief", () => {
    expect(toIndianE164("098480 18193")).toBe("+919848018193");
    expect(formatIndianMobile("098480 18193")).toBe("+91 98480 18193");
  });
});

describe("WhatsApp link (property 6)", () => {
  it("carries any message exactly, on a digits-only path", () => {
    fc.assert(
      fc.property(
        mobile,
        fc.string({ unit: "grapheme", minLength: 1 }),
        (m, message) => {
          const url = new URL(buildWhatsAppLink({ phone: m, message }));
          expect(url.origin).toBe("https://wa.me");
          expect(url.pathname).toMatch(/^\/91\d{10}$/);
          expect(url.searchParams.get("text")).toBe(message);
        },
      ),
    );
  });

  it("keeps Telugu text and symbols intact", () => {
    const message = "నమస్తే! Class 10 kit: 100% ready? a+b & c=d #1";
    const url = new URL(
      buildWhatsAppLink({ phone: "+91 98480 18193", message }),
    );
    expect(url.searchParams.get("text")).toBe(message);
    expect(url.toString()).not.toContain("+");
  });

  it("omits text when there is no message and rejects bad numbers", () => {
    expect(buildWhatsAppLink({ phone: "9848018193" })).toBe(
      "https://wa.me/919848018193",
    );
    expect(() => buildWhatsAppLink({ phone: "12345" })).toThrow();
  });
});

const isbn10 = digits(9).map((d) => d + isbn10CheckDigit(d));
const isbn13 = fc
  .tuple(fc.constantFrom("978", "979"), digits(9))
  .map(([p, d]) => p + d + isbn13CheckDigit(p + d));

function corruptions(isbn: string): string[] {
  const out: string[] = [];
  const alphabet = isbn.length === 10 ? "0123456789X" : "0123456789";
  for (let i = 0; i < isbn.length; i += 1) {
    for (const c of alphabet) {
      if (c === isbn[i]) continue;
      if (c === "X" && i !== 9) continue;
      out.push(isbn.slice(0, i) + c + isbn.slice(i + 1));
    }
  }
  return out;
}

describe("ISBN (property 7)", () => {
  it("converts every valid ISBN-10 to a valid ISBN-13", () => {
    fc.assert(
      fc.property(isbn10, (x) => {
        expect(isValidIsbn10(x)).toBe(true);
        const converted = isbn10to13(x);
        expect(isValidIsbn13(converted)).toBe(true);
        expect(converted.slice(3, 12)).toBe(x.slice(0, 9));
      }),
    );
  });

  it("rejects every single-character corruption", () => {
    fc.assert(
      fc.property(isbn10, isbn13, (x10, x13) => {
        for (const bad of corruptions(x10))
          expect(isValidIsbn10(bad)).toBe(false);
        for (const bad of corruptions(x13))
          expect(isValidIsbn13(bad)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });

  it("handles real ISBNs, hyphens and a lowercase x", () => {
    expect(toIsbn13("0-19-852663-6")).toBe("9780198526636");
    expect(toIsbn13("978-0-19-852663-6")).toBe("9780198526636");
    expect(isValidIsbn10("0-8044-2957-x")).toBe(true);
    expect(cleanIsbn(" 978 0 19 ")).toBe("978019");
    expect(toIsbn13("1234567890")).toBeNull();
    expect(() => isbn10to13("1234567890")).toThrow();
  });
});

describe("money (property 8)", () => {
  const paise = fc.integer({ min: 0, max: 10 ** 13 });

  it("formatINR round-trips through parseINR in both locales", () => {
    fc.assert(
      fc.property(paise, fc.constantFrom("en", "te" as const), (p, locale) => {
        expect(parseINR(formatINR(p, locale))).toBe(p);
      }),
    );
  });

  it("groups digits the Indian way", () => {
    fc.assert(
      fc.property(paise, (p) => {
        const integerPart = formatINR(p).replace("₹", "").split(".")[0];
        expect(integerPart).toMatch(/^(\d{1,3}|\d{1,2}(,\d{2})*,\d{3})$/);
      }),
    );
    expect(formatINR(10_000_000)).toBe("₹1,00,000");
    expect(formatINR(123_450)).toBe("₹1,234.50");
    expect(formatINR(0)).toBe("₹0");
  });

  it("parses common typed forms and rejects the rest", () => {
    expect(parseINR("Rs. 99")).toBe(9900);
    expect(parseINR("1,234.5")).toBe(123_450);
    expect(parseINR(" ₹ 1,00,000 ")).toBe(10_000_000);
    for (const bad of ["", "-5", "1.234", "abc", "₹", "1e5"]) {
      expect(parseINR(bad)).toBeNull();
    }
  });

  it("refuses negative or fractional paise", () => {
    expect(() => formatINR(-1)).toThrow(RangeError);
    expect(() => formatINR(1.5)).toThrow(RangeError);
  });
});

describe("slug", () => {
  it("always produces a valid slug or an empty string, and is idempotent", () => {
    fc.assert(
      fc.property(fc.string({ unit: "grapheme" }), (text) => {
        const slug = slugify(text);
        expect(slug === "" || isValidSlug(slug)).toBe(true);
        expect(slugify(slug)).toBe(slug);
      }),
    );
  });

  it("handles typical titles", () => {
    expect(slugify("Oxford English Grammar – Class 10")).toBe(
      "oxford-english-grammar-class-10",
    );
    expect(slugify("Pens & Pencils")).toBe("pens-and-pencils");
    expect(slugify("Café Résumé")).toBe("cafe-resume");
    expect(slugify("తెలుగు వాచకం")).toBe("");
  });

  it("uniqueSlug appends the first free number", () => {
    expect(uniqueSlug("notebooks", new Set())).toBe("notebooks");
    expect(uniqueSlug("notebooks", new Set(["notebooks", "notebooks-2"]))).toBe(
      "notebooks-3",
    );
  });
});
