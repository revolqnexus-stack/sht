import { defineRouting } from "next-intl/routing";

/**
 * Locale routing (A1, R3.1). English at `/` with no prefix, Telugu under
 * `/te`. No Accept-Language or cookie detection: the URL alone decides the
 * locale. Slugs are English in both locales.
 */
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const routing = defineRouting({
  locales: ["en", "te"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: {
    name: LOCALE_COOKIE,
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
  },
});

export type AppLocale = (typeof routing.locales)[number];

/** All business dates and times are shown in shop time (R3.6). */
export const TIME_ZONE = "Asia/Kolkata";

export function otherLocale(locale: AppLocale): AppLocale {
  return locale === "en" ? "te" : "en";
}
