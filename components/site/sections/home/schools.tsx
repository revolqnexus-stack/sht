import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n/navigation";
import { stickers } from "@/lib/stickers";

import { shopWhatsApp } from "./shared";
import { ARROW, RunningHead, Stamp, WhatsAppButton } from "../../ui";

/** For schools in three steps (R8.6), written on the held-up sheet. */
export async function Schools({ number = "04" }: { number?: string }) {
  const t = await getTranslations("home.schools");
  const wa = await getTranslations("whatsapp");
  const paper = stickers["paper-held"];
  const steps = [1, 2, 3] as const;

  return (
    <section
      id="schools"
      aria-labelledby="schools-title"
      className="relative scroll-mt-28 overflow-x-clip py-16 md:py-24"
    >
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div className="mt-10 grid items-center gap-16 lg:grid-cols-12">
          <div
            className="relative mx-auto w-full max-w-[520px] lg:order-2 lg:col-span-6 lg:col-start-7"
            data-reveal
          >
            <Image
              src={paper.src}
              width={paper.width}
              height={paper.height}
              alt=""
              sizes="(min-width: 1024px) 520px, 92vw"
              className="cutout h-auto w-full"
            />
            {/* Paper area: x 14% to 87%, y 14% to 84% of the image. */}
            <ol className="absolute top-[19%] right-[17%] left-[18%] flex flex-col gap-4 sm:gap-6">
              {steps.map((n) => (
                <li key={n} className="flex gap-3 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className="font-serif text-3xl leading-none text-oxblood sm:text-5xl"
                  >
                    {n}
                  </span>
                  <span>
                    <span className="block font-serif text-base leading-tight text-charcoal sm:text-xl">
                      {t(`step${n}`)}
                    </span>
                    <span className="mt-1 hidden body-6 text-charcoal/75 sm:block">
                      {t(`step${n}Body`)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <Stamp
              rim="SRI HARI TRADERS · PRODDATUR · A.P. · "
              centre="SCHOOL"
              size={110}
              rotate={10}
              className="absolute right-[8%] bottom-[10%] w-[22%] max-w-[110px]"
            />
          </div>

          <div className="lg:order-1 lg:col-span-5" data-reveal>
            <h2 id="schools-title" className="heading-1 text-forest">
              {t("title")}
            </h2>
            <p className="mt-6 max-w-[420px] body-3 text-muted">{t("body")}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <WhatsAppButton href={shopWhatsApp(wa("schoolQuote"))}>
                {t("cta")}
              </WhatsAppButton>
              <Link href="/schools" className="link-rule button-md text-forest">
                {t("more")}
                {ARROW}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
