import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";
import { stickers } from "@/lib/stickers";

import { PhoneIcon } from "../../icons";
import { Sticker } from "../../sticker";
import { ARROW, HandNote, RunningHead } from "../../ui";

/**
 * Visit the shop (R8.10). Until shop photographs arrive (Open Question 10),
 * the stationery collage sits in the polaroid's window. Hours are set as a
 * timetable with dotted leaders.
 */
export async function Visit({ number = "06" }: { number?: string }) {
  const t = await getTranslations("home.visit");
  const locale = (await getLocale()) as AppLocale;
  const hours = groupHours(business.hours, locale);
  const phone = formatIndianMobile(business.phoneE164) ?? "";
  const frame = stickers.polaroid;

  return (
    <section
      aria-labelledby="visit-title"
      className="relative overflow-x-clip py-24 md:py-32"
    >
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div className="mt-16 grid items-center gap-16 lg:grid-cols-12">
          <div
            className="relative mx-auto w-full max-w-[360px] lg:col-span-5"
            data-reveal
          >
            {/* Photo window: x 22% to 88%, y 14% to 87% of the frame. */}
            <div className="absolute top-[13.5%] right-[12%] bottom-[12.5%] left-[22%] overflow-hidden">
              <Image
                src="/art/collage.webp"
                width={900}
                height={1600}
                alt={t("photoAlt")}
                sizes="(min-width: 1024px) 240px, 60vw"
                className="size-full object-cover saturate-[0.8] sepia-[0.2]"
              />
            </div>
            <Image
              src={frame.src}
              width={frame.width}
              height={frame.height}
              alt=""
              sizes="(min-width: 1024px) 360px, 80vw"
              className="cutout relative h-auto w-full"
            />
            <Sticker
              name="wall-clock"
              width={110}
              rotate={-6}
              depth={0.6}
              drag
              className="-right-6 -bottom-4 z-10"
            />
            <HandNote rotate={-4} className="absolute -bottom-10 left-6">
              {t("note")}
            </HandNote>
          </div>

          <div className="lg:col-span-6 lg:col-start-7" data-reveal>
            <h2 id="visit-title" className="heading-1 text-forest">
              {t("title")}
            </h2>

            <p className="mt-10 annot text-muted">{t("address")}</p>
            <p
              className="mt-3 max-w-[480px] heading-4 text-charcoal"
              lang={locale}
            >
              {business.address[locale]}
            </p>

            <p className="mt-10 annot text-muted">{t("hours")}</p>
            <dl className="mt-3 max-w-[480px] border-t border-charcoal/15">
              {hours.map((row) => (
                <div
                  key={row.days}
                  className="toc-row border-b border-charcoal/15 py-3"
                >
                  <dt className="title-2 text-charcoal">{row.days}</dt>
                  <span />
                  <span className="leader" aria-hidden="true" />
                  <dd className="text-right body-6 text-muted">
                    {row.slots.map((slot) => (
                      <span key={slot} className="block">
                        {slot}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href={directionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-forest button-md"
              >
                {t("directions")}
                {ARROW}
              </a>
              <a
                href={`tel:${business.phoneE164}`}
                className="btn btn-line button-md"
              >
                <PhoneIcon width={16} height={16} />
                {t("call", { phone })}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
