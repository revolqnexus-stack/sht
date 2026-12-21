"use client";

import { useLocale, useTranslations } from "next-intl";

import { track } from "@/lib/analytics/track";
import { Link, usePathname } from "@/lib/i18n/navigation";
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  otherLocale,
  type AppLocale,
} from "@/lib/i18n/routing";

/**
 * EN / తెలుగు toggle (R3.2). A real link to the same path in the other locale,
 * so it works without JavaScript and crawlers can follow it. Navigation
 * scrolls to the top (Link default). On click it stores the choice in the
 * NEXT_LOCALE cookie, because the proxy only writes that cookie on full page
 * loads, not on client-side navigation.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const t = useTranslations("language");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const target = otherLocale(locale);

  return (
    <Link
      href={pathname}
      locale={target}
      hrefLang={target}
      className={className}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
        track("language_switched", {
          from: locale,
          to: target,
          path: pathname,
        });
      }}
    >
      {/* System font for the label, so English pages do not download the
          Telugu web font just for this word. */}
      <span lang={target} className="font-sans">
        {t("otherName")}
      </span>
      <span className="sr-only">{t("switchTo")}</span>
    </Link>
  );
}
