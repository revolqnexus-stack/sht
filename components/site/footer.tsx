import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { NAV_ITEMS } from "./header";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { MadeByRevolq } from "./made-by-revolq";
import { Sticker } from "./sticker";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * Footer (R4.3, R8.11, R8.12): WhatsApp banner, three columns (explore,
 * come by, say hello), a closing wordmark and the legal bar. Reads
 * lib/config/business.ts until site_settings is wired up.
 */
export async function Footer() {
  const [t, nav, wa, locale, year] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    getTranslations("whatsapp"),
    getLocale() as Promise<AppLocale>,
    currentYear(),
  ]);
  const hours = groupHours(business.hours, locale);
  const phone = formatIndianMobile(business.phoneE164) ?? "";
  const whatsapp = buildWhatsAppLink({
    phone: business.whatsappE164,
    message: wa("general"),
  });

  const heading = "caption-3 tracking-widest text-paper/45 uppercase";
  const handLink =
    "font-hand text-2xl leading-tight text-paper/80 transition-colors duration-300 hover:text-highlight";

  return (
    <footer
      id="site-footer"
      className="overflow-x-clip bg-ink-deep pb-20 text-paper md:pb-0"
    >
      {/* Banner: the final call to action on every page. */}
      <section
        aria-labelledby="footer-banner"
        className="relative flex justify-center border-b border-paper/10 px-6 py-20 md:py-24"
      >
        <Sticker
          name="vinyl"
          width={360}
          className="spin -top-24 -left-28 hidden opacity-80 md:block"
        />
        <Sticker
          name="megaphone-bolt"
          width={190}
          rotate={-12}
          className="right-4 bottom-6 hidden md:block"
        />
        <Sticker
          name="fountain-pen"
          width={110}
          rotate={24}
          className="top-10 right-[22%] hidden lg:block"
        />

        <div className="relative z-10 flex max-w-[560px] flex-col items-center gap-4 text-center">
          <p className="font-hand text-2xl text-paper/55">{t("hand")}</p>
          <h2 id="footer-banner" className="heading-2 text-paper">
            {t("title")}{" "}
            <span className="text-highlight">{t("titleAccent")}</span>
          </h2>
          <p className="body-3 text-paper/60">{t("sub")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-whatsapp px-5 py-2 button-md text-ink-deep transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-px"
            >
              <WhatsAppIcon />
              {t("cta")}
            </a>
            <a
              href={`tel:${business.phoneE164}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-paper/30 px-5 py-2 button-md text-paper transition-colors duration-300 hover:border-paper/60 hover:bg-paper/10"
            >
              <PhoneIcon />
              {t("call")}
            </a>
          </div>
        </div>
      </section>

      {/* Three columns. */}
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-20">
        <section aria-labelledby="footer-explore">
          <h2 id="footer-explore" className={heading}>
            {t("explore")}
          </h2>
          <ul className="mt-6 flex flex-col gap-2">
            {NAV_ITEMS.filter((item) => item.key !== "home").map(
              ({ href, key }) => (
                <li key={key}>
                  <Link href={href} className={handLink}>
                    {nav(key)}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <h3 className={`${heading} mt-10`}>{t("publishers")}</h3>
          {/* Names only, never "partners" (A7). */}
          <p className="mt-3 body-6 text-paper/70">
            {business.publishers.join(", ")}
          </p>
        </section>

        <section aria-labelledby="footer-come-by">
          <h2 id="footer-come-by" className={heading}>
            {t("comeBy")}
          </h2>
          <address
            className="mt-6 body-6 text-paper/70 not-italic"
            lang={locale}
          >
            {business.address[locale]}
          </address>
          <dl className="mt-6 flex flex-col gap-3">
            {hours.map((row) => (
              <div key={row.days}>
                <dt className="caption-3 tracking-widest text-paper/40 uppercase">
                  {row.days}
                </dt>
                {row.slots.map((slot) => (
                  <dd key={slot} className="body-6 text-paper/75">
                    {slot}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <a
            href={directionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center caption-3 tracking-widest text-highlight uppercase transition-opacity duration-300 hover:opacity-75"
          >
            {t("directions")} ↗
          </a>
        </section>

        <section
          aria-labelledby="footer-hello"
          className="sm:col-span-2 lg:col-span-1"
        >
          <h2 id="footer-hello" className={heading}>
            {t("sayHello")}
          </h2>
          <div className="relative mt-6 h-28 w-32" aria-hidden="true">
            <Sticker
              name="envelope"
              width={120}
              rotate={-6}
              className="top-0 left-0"
            />
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            <li>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={handLink}
              >
                WhatsApp ↗
              </a>
            </li>
            <li>
              <a href={`tel:${business.phoneE164}`} className={handLink}>
                {phone}
              </a>
            </li>
          </ul>
        </section>
      </div>

      <div
        className="mx-6 h-px bg-paper/10 lg:mx-auto lg:max-w-6xl"
        aria-hidden="true"
      />

      {/* Closing wordmark. */}
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <Link
          href="/"
          className="footer-wordmark block font-heading leading-none font-bold tracking-tight text-paper/90 transition-colors duration-300 hover:text-highlight"
        >
          {business.name[locale]}
        </Link>
      </div>

      {/* Legal bar. */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-6 pt-4 pb-8 text-paper/40">
        <span className="caption-5">{t("rights", { year })}</span>
        {/* GSTIN is TODO_CONTENT; hidden while empty (R4.3). */}
        {business.gstin && (
          <span className="caption-5">
            {t("gstin")}: {business.gstin}
          </span>
        )}
        {(["privacy", "terms", "refunds"] as const).map((key) => (
          <Link
            key={key}
            href={`/${key}`}
            className="caption-5 inline-flex min-h-11 items-center transition-colors duration-300 hover:text-paper/70"
          >
            {t(key)}
          </Link>
        ))}
        <span className="ml-auto">
          <MadeByRevolq />
        </span>
      </div>
    </footer>
  );
}
