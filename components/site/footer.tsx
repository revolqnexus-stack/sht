import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { NAV_ITEMS } from "./header";
import { PhoneIcon } from "./icons";
import { MadeByRevolq } from "./made-by-revolq";
import { Sticker } from "./sticker";
import { ARROW, Stamp, WhatsAppButton } from "./ui";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * Footer, set like the back matter of a book: a closing call to action, an
 * index of pages, the shop's particulars, a colophon line, and the name set
 * large as the last word.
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

  const head = "annot text-mist";
  const link = "text-ivory/85 transition-colors duration-300 hover:text-ivory";

  return (
    <footer
      id="site-footer"
      className="on-dark relative overflow-x-clip bg-forest pb-24 text-ivory md:pb-0"
    >
      {/* Closing call to action */}
      <section
        aria-labelledby="footer-banner"
        className="relative border-b border-ivory/10"
      >
        <div className="shell grid items-center gap-12 py-24 md:py-28 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-7">
            <p className="font-hand text-2xl text-brass">{t("hand")}</p>
            <h2 id="footer-banner" className="mt-4 max-w-[640px] heading-1">
              {t("title")}{" "}
              <span className="text-brass">{t("titleAccent")}</span>
            </h2>
            <p className="mt-6 max-w-[460px] body-3 text-mist">{t("sub")}</p>
            <div className="mt-10 flex flex-wrap gap-3">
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
          <div
            className="relative hidden h-72 lg:col-span-5 lg:block"
            aria-hidden="true"
          >
            <Sticker
              name="vinyl"
              width={300}
              className="spin top-0 right-10 opacity-90"
            />
            <Sticker
              name="megaphone-bolt"
              width={170}
              rotate={-10}
              className="bottom-0 left-4"
            />
            <Stamp
              rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
              centre="INK"
              size={110}
              rotate={-14}
              className="absolute top-2 left-24 !text-brass !mix-blend-normal"
            />
          </div>
        </div>
      </section>

      {/* Back matter */}
      <div className="shell grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        <section aria-labelledby="footer-explore" className="lg:col-span-3">
          <h2 id="footer-explore" className={head}>
            {t("explore")}
          </h2>
          <ol className="mt-6 flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, key }, i) => (
              <li key={key}>
                <Link
                  href={href}
                  className={`group flex min-h-10 items-baseline gap-3 ${link}`}
                >
                  <span className="annot text-mist/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-xl">{nav(key)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="footer-come-by" className="lg:col-span-4">
          <h2 id="footer-come-by" className={head}>
            {t("comeBy")}
          </h2>
          <address
            className="mt-6 max-w-[320px] body-3 text-ivory/85 not-italic"
            lang={locale}
          >
            {business.address[locale]}
          </address>
          <dl className="mt-6 flex flex-col gap-3">
            {hours.map((row) => (
              <div key={row.days} className="flex flex-wrap gap-x-4">
                <dt className="w-20 pt-1 annot text-mist">{row.days}</dt>
                <dd className="body-6 text-ivory/85">
                  {row.slots.join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
          <a
            href={directionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="link-rule mt-4 button-md text-brass"
          >
            {t("directions")}
            {ARROW}
          </a>
        </section>

        <section aria-labelledby="footer-hello" className="lg:col-span-3">
          <h2 id="footer-hello" className={head}>
            {t("sayHello")}
          </h2>
          <ul className="mt-6 flex flex-col gap-2">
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
          </ul>
        </section>

        <section aria-labelledby="footer-publishers" className="lg:col-span-2">
          <h2 id="footer-publishers" className={head}>
            {t("publishers")}
          </h2>
          {/* Names only, never "partners" (A7). */}
          <p className="mt-6 body-6 text-ivory/85">
            {business.publishers.join(", ")}
          </p>
        </section>
      </div>

      {/* The last word */}
      <div className="shell">
        <div className="rule-dark" />
        <Link
          href="/"
          className="block py-8 font-serif text-[clamp(3rem,12.5vw,11rem)] leading-[0.9] tracking-[-0.045em] text-ivory/90 transition-colors duration-500 hover:text-ivory"
        >
          {business.name[locale]}
        </Link>
      </div>

      {/* Colophon */}
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-ivory/10 pt-4 pb-8 text-mist">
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
    </footer>
  );
}
