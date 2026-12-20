import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { business, directionsUrl } from "@/lib/config/business";
import { groupHours } from "@/lib/hours/format";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatIndianMobile } from "@/lib/phone";
import { stickers } from "@/lib/stickers";

import { Kicker } from "./shared";
import { MapPinIcon, PhoneIcon } from "../../icons";
import { Sticker } from "../../sticker";

/**
 * Visit the shop (R8.10). Until shop photos arrive (Open Question 10), the
 * stationery collage sits inside the polaroid's photo window. The map facade
 * and live open status (R9) slot in here later.
 */
export async function Visit() {
  const t = await getTranslations("home.visit");
  const locale = (await getLocale()) as AppLocale;
  const hours = groupHours(business.hours, locale);
  const phone = formatIndianMobile(business.phoneE164) ?? "";
  const frame = stickers.polaroid;

  return (
    <section
      aria-labelledby="visit-title"
      className="ruled relative overflow-x-clip px-4 py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div className="relative mx-auto w-full max-w-[380px]" data-reveal>
          {/* Photo window: x 22% to 88%, y 14% to 87% of the frame. */}
          <div className="absolute top-[13.5%] right-[12%] bottom-[12.5%] left-[22%] overflow-hidden">
            <Image
              src="/art/collage.webp"
              width={900}
              height={1600}
              alt={t("photoAlt")}
              sizes="(min-width: 768px) 260px, 60vw"
              className="size-full object-cover"
            />
          </div>
          <Image
            src={frame.src}
            width={frame.width}
            height={frame.height}
            alt=""
            sizes="(min-width: 768px) 380px, 85vw"
            className="relative h-auto w-full"
          />
          <Sticker
            name="wall-clock"
            width={120}
            rotate={-8}
            depth={0.8}
            drag
            className="-right-8 -bottom-6 z-10"
          />
        </div>

        <div data-reveal>
          <Kicker>{t("kicker")}</Kicker>
          <h2 id="visit-title" className="mt-2 heading-2">
            {t("title")}
          </h2>

          <h3 className="mt-8 title-4 tracking-widest text-neutral-600 uppercase">
            {t("address")}
          </h3>
          <p className="mt-2 max-w-[440px] body-3" lang={locale}>
            {business.address[locale]}
          </p>

          <h3 className="mt-6 title-4 tracking-widest text-neutral-600 uppercase">
            {t("hours")}
          </h3>
          <dl className="mt-2 space-y-1">
            {hours.map((row) => (
              <div key={row.days} className="flex flex-wrap gap-x-3">
                <dt className="body-1">{row.days}</dt>
                <dd className="body-3">{row.slots.join(", ")}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={directionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink-deep bg-ink px-4 py-2 button-md text-paper"
            >
              <MapPinIcon />
              {t("directions")}
            </a>
            <a
              href={`tel:${business.phoneE164}`}
              className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink-deep bg-paper px-4 py-2 button-md text-ink-deep"
            >
              <PhoneIcon />
              {t("call", { phone })}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
