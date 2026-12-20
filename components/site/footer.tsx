import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";

import { NAV_ITEMS } from "./header";
import { MapPinIcon } from "./icons";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * Footer skeleton (R4.3). Reads lib/config/business.ts until site_settings
 * exists. The live open/closed badge (R9) slots in next to the hours.
 */
export async function Footer() {
  const [t, locale, year] = await Promise.all([
    getTranslations("footer"),
    getLocale() as Promise<AppLocale>,
    currentYear(),
  ]);
  const nav = await getTranslations("nav");
  const hours = groupHours(business.hours, locale);
  const phone = formatIndianMobile(business.phoneE164);

  const heading = "font-heading text-step-1 font-bold";

  return (
    <footer className="mt-16 bg-ink-deep pb-20 text-paper md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <section aria-labelledby="footer-address">
          <h2 id="footer-address" className={heading}>
            {t("address")}
          </h2>
          <address className="mt-3 not-italic">
            <p lang={locale}>{business.address[locale]}</p>
            {phone && (
              <p className="mt-2">
                <a
                  href={`tel:${business.phoneE164}`}
                  className="underline underline-offset-4"
                >
                  {phone}
                </a>
              </p>
            )}
          </address>
          <a
            href={directionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-highlight decoration-2 underline-offset-4"
          >
            <MapPinIcon />
            {t("directions")}
          </a>
        </section>

        <section aria-labelledby="footer-hours">
          <h2 id="footer-hours" className={heading}>
            {t("hours")}
          </h2>
          <dl className="mt-3 space-y-2">
            {hours.map((row) => (
              <div key={row.days}>
                <dt className="font-semibold">{row.days}</dt>
                {row.slots.map((slot) => (
                  <dd key={slot}>{slot}</dd>
                ))}
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="footer-links">
          <h2 id="footer-links" className={heading}>
            {t("quickLinks")}
          </h2>
          <ul className="mt-3 space-y-1">
            {NAV_ITEMS.filter((item) => item.key !== "home").map(
              ({ href, key }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center hover:underline"
                  >
                    {nav(key)}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </section>

        <section aria-labelledby="footer-publishers">
          <h2 id="footer-publishers" className={heading}>
            {t("publishers")}
          </h2>
          {/* Names only, never "partners" (A7). */}
          <ul className="mt-3 space-y-1">
            {business.publishers.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="border-t border-paper/20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-step--1">
          <p>{t("rights", { year })}</p>
          {/* GSTIN is TODO_CONTENT; hidden while empty (R4.3). */}
          {business.gstin && (
            <p>
              {t("gstin")}: {business.gstin}
            </p>
          )}
          <ul className="flex gap-4">
            {(["privacy", "terms", "refunds"] as const).map((key) => (
              <li key={key}>
                <Link
                  href={`/${key}`}
                  className="inline-flex min-h-11 items-center hover:underline"
                >
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
