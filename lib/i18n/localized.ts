import type { AppLocale } from "./routing";

/**
 * Bilingual DB content (R3.4, design §3, property 10).
 *
 * Rows store `<field>_en` and `<field>_te`. On the Telugu site, an empty
 * Telugu value falls back to English. The returned `lang` lets the caller mark
 * the fallback element with `lang="en"` while `<html lang>` stays `te`.
 */
export type Localized = { value: string; lang: AppLocale };

type BilingualRow<F extends string> = {
  [K in `${F}_en` | `${F}_te`]?: string | null;
};

function hasText(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function localized<F extends string>(
  row: BilingualRow<F>,
  field: F,
  locale: AppLocale,
): Localized {
  const en = row[`${field}_en`];
  if (locale === "te") {
    const te = row[`${field}_te`];
    if (hasText(te)) return { value: te, lang: "te" };
  }
  return { value: en ?? "", lang: "en" };
}

/** Same rule for `{ en, te }` JSON values (`content_blocks`). */
export function localizedJson(
  value: { en?: string | null; te?: string | null } | null | undefined,
  locale: AppLocale,
): Localized {
  return localized({ v_en: value?.en, v_te: value?.te }, "v", locale);
}

/**
 * Props for an element that shows a localized value: adds `lang` only when it
 * differs from the page locale.
 */
export function langProps(
  item: Localized,
  pageLocale: AppLocale,
): { lang?: AppLocale } {
  return item.lang === pageLocale ? {} : { lang: item.lang };
}
