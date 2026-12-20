import type { AppLocale } from "./i18n/routing";

/**
 * Money is stored as integer paise (₹1 = 100 paise). Display uses Indian digit
 * grouping (1,00,000) in both locales (R3.6, design §13 property 8).
 */

const INTL_LOCALE: Record<AppLocale, string> = { en: "en-IN", te: "te-IN" };

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(locale: AppLocale, fractionDigits: 0 | 2) {
  const key = `${locale}:${fractionDigits}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    formatters.set(key, f);
  }
  return f;
}

/**
 * `₹1,00,000` for whole rupees, `₹1,234.50` otherwise. Formats from a decimal
 * string, so large amounts never pass through floating point.
 */
export function formatINR(paise: number, locale: AppLocale = "en"): string {
  if (!Number.isSafeInteger(paise) || paise < 0) {
    throw new RangeError(
      "formatINR: paise must be a non-negative safe integer",
    );
  }
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;
  const decimal = `${rupees}.${String(rest).padStart(2, "0")}`;
  // Intl accepts exact decimal strings (Intl.NumberFormat v3).
  return formatter(locale, rest === 0 ? 0 : 2).format(
    decimal as unknown as number,
  );
}

/**
 * Parses `₹1,00,000`, `1234.5`, `Rs. 99` and similar into paise. Returns null
 * for anything that is not a non-negative amount with at most 2 decimals.
 */
export function parseINR(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/^(₹|rs\.?|inr)\s*/i, "")
    .replace(/[,\s\u00a0]/g, "");
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) return null;

  const [, whole = "0", fraction = ""] = match;
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(paise) ? paise : null;
}
