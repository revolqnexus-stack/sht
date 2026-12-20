import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { publishers } from "@/lib/config/publishers";
import { groupHours } from "@/lib/hours/format";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { Deckle } from "./dividers";
import { NAV_ITEMS } from "./header";
import { PhoneIcon } from "./icons";
import { MadeByRevolq } from "./made-by-revolq";
import { OpenBadge } from "./open-badge.client";
import { Sticker } from "./sticker";
import { ARROW, Stamp, WhatsAppButton } from "./ui";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * Footer, set like the back matter of a book: a closing call to action with
 * the live open status, an index of pages, the shop's particulars, the
 * publishers, a running banner and the name set large as the last word.
 */
export async function Footer() {
  const [t, nav, wa, hoursT, locale, year] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    getTranslations("whatsapp"),
    getTranslations("hours"),
    getLocale() as Promise<AppLocale>,
    currentYear(),
  ]);
  const hours = groupHours(business.hours, locale);
  const phone = formatIndianMobile(business.phoneE164) ?? "";
  const whatsapp = buildWhatsAppLink({
    phone: business.whatsappE164,
    message: wa("general"),
  });
  const badgeText = {
    open: hoursT("open"),
    closingSoon: hoursT("closingSoon"),
    closed: hoursT("closed"),
    opensAt: hoursT.raw("opensAt") as string,
    closesAt: hoursT.raw("closesAt") as string,
  };

  const head = "annot text-brass";
  const link = "text-ivory/80 transition-colors duration-300 hover:text-ivory";
  const banner = t("marquee");

  return (
    <footer id="site-footer" className="on-dark relative text-ivory">
      <Deckle />
      <div className="overflow-x-clip bg-forest pb-24 md:pb-0">
        {/* Closing call to action */}
        <section
          aria-labelledby="footer-banner"
          className="shell grid items-center gap-10 pt-16 pb-14 md:pt-20 lg:grid-cols-12"
        >
          <div className="relative z-10 lg:col-span-7">
            <p className="font-hand text-2xl text-brass">{t("hand")}</p>
            <h2 id="footer-banner" className="mt-3 max-w-[640px] heading-1">
              {t("title")}{" "}
              <span className="text-brass">{t("titleAccent")}</span>
            </h2>
            <p className="mt-5 max-w-[460px] body-3 text-mist">{t("sub")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <WhatsAppButton href={whatsapp} tone="ivory">
                {t("cta")}
              </WhatsAppButton>
              <a
                href={`tel:${business.phoneE164}`}
                className="btn btn-line-ivory button-md"
              >
                <PhoneIcon width={16} height={16} />
                {t("call")}
              </a>
            </div>
          </div>
          <div className="relative h-64 lg:col-span-5" aria-hidden="true">
            <Sticker
              name="vinyl"
              width={260}
              className="spin top-0 right-[8%] opacity-90"
            />
            <Sticker
              name="megaphone-bolt"
              width={160}
              rotate={-10}
              className="bottom-0 left-[6%]"
            />
            <Stamp
              rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
              centre="INK"
              size={104}
              rotate={-14}
              className="absolute top-2 left-[22%] !text-brass !mix-blend-normal"
            />
          </div>
        </section>

        {/* Running banner */}
        <div
          className="marquee border-y border-ivory/10 py-5"
          aria-hidden="true"
        >
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0 items-center">
                {Array.from({ length: 4 }, (_, i) => (
                  <span
                    key={i}
                    className="footer-outline px-8 font-serif text-5xl whitespace-nowrap md:text-7xl"
                  >
                    {banner}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* Back matter */}
        <div className="shell grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <section aria-labelledby="footer-explore" className="lg:col-span-3">
            <h2 id="footer-explore" className={head}>
              {t("explore")}
            </h2>
            <ol className="mt-5 flex flex-col">
              {NAV_ITEMS.map(({ href, key }, i) => (
                <li key={key}>
                  <Link
                    href={href}
                    className={`group flex min-h-10 items-baseline gap-3 ${link}`}
                  >
                    <span className="annot text-mist/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-xl transition-transform duration-500 group-hover:translate-x-1">
                      {nav(key)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="footer-come-by" className="lg:col-span-4">
            <h2 id="footer-come-by" className={head}>
              {t("comeBy")}
            </h2>
            <div className="mt-5">
              <OpenBadge
                week={business.hours}
                locale={locale}
                text={badgeText}
                tone="dark"
              />
            </div>
            <address
              className="mt-5 max-w-[340px] body-6 text-ivory/80 not-italic"
              lang={locale}
            >
              {business.address[locale]}
            </address>
            <dl className="mt-5 flex flex-col gap-2">
              {hours.map((row) => (
                <div key={row.days} className="flex flex-wrap gap-x-4">
                  <dt className="w-20 pt-1 annot text-mist">{row.days}</dt>
                  <dd className="body-6 text-ivory/80">
                    {row.slots.join(" · ")}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={directionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="link-rule mt-3 button-md text-brass"
            >
              {t("directions")}
              {ARROW}
            </a>
          </section>

          <section aria-labelledby="footer-hello" className="lg:col-span-2">
            <h2 id="footer-hello" className={head}>
              {t("sayHello")}
            </h2>
            <ul className="mt-5 flex flex-col gap-2">
              <li>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-serif text-xl ${link}`}
                >
                  WhatsApp ↗
                </a>
              </li>
              <li>
                <a
                  href={`tel:${business.phoneE164}`}
                  className={`font-serif text-xl ${link}`}
                >
                  {phone}
                </a>
              </li>
              <li>
                <Link href="/#enquire" className={`font-serif text-xl ${link}`}>
                  {t("enquire")}
                </Link>
              </li>
            </ul>
          </section>

          <section
            aria-labelledby="footer-publishers"
            className="lg:col-span-3"
          >
            <h2 id="footer-publishers" className={head}>
              {t("publishers")}
            </h2>
            {/* Names only, never "partners" (A7). */}
            <ul className="mt-5 flex flex-wrap gap-2">
              {publishers.slice(0, 10).map((p) => (
                <li
                  key={p.name}
                  className="rounded-full border border-ivory/15 px-3 py-1 text-xs text-ivory/75"
                >
                  {p.name}
                </li>
              ))}
              <li>
                <Link
                  href="/publishers"
                  className="inline-flex rounded-full border border-brass/60 px-3 py-1 text-xs text-brass transition-colors duration-300 hover:bg-brass hover:text-charcoal"
                >
                  +{publishers.length - 10}
                </Link>
              </li>
            </ul>
          </section>
        </div>

        {/* The last word */}
        <div className="shell">
          <div className="rule-dark" />
          <div className="flex items-end justify-between gap-6 py-8">
            <Link
              href="/"
              data-fill
              className="footer-wordmark block font-serif text-[clamp(2.75rem,11.5vw,10rem)] leading-[0.9] tracking-[-0.045em]"
            >
              {business.name[locale]}
            </Link>
            <a
              href="#main"
              className="nav-tool mb-3 hidden size-14 shrink-0 items-center justify-center rounded-full !border-ivory/25 !text-ivory transition-transform duration-500 hover:-translate-y-1 md:flex"
              aria-label={t("top")}
            >
              ↑
            </a>
          </div>
        </div>

        {/* Colophon */}
        <div className="shell flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-ivory/10 pt-3 pb-8 text-mist">
          <span className="annot">{t("rights", { year })}</span>
          {/* GSTIN is TODO_CONTENT; hidden while empty (R4.3). */}
          {business.gstin && (
            <span className="annot">
              {t("gstin")}: {business.gstin}
            </span>
          )}
          {(["privacy", "terms", "refunds"] as const).map((key) => (
            <Link
              key={key}
              href={`/${key}`}
              className="inline-flex min-h-11 items-center annot transition-colors duration-300 hover:text-ivory"
            >
              {t(key)}
            </Link>
          ))}
          <span className="ml-auto">
            <MadeByRevolq />
          </span>
        </div>
      </div>
    </footer>
  );
}
