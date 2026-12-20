import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { stickers } from "@/lib/stickers";

import { Kicker, shopWhatsApp, WhatsAppButton } from "./shared";
import { Sticker } from "../../sticker";

/** For schools in 3 steps (R8.6), written on the held-up sheet of paper. */
export async function Schools() {
  const t = await getTranslations("home.schools");
  const wa = await getTranslations("whatsapp");
  const paper = stickers["paper-held"];
  const steps = [1, 2, 3] as const;

  return (
    <section
      id="schools"
      aria-labelledby="schools-title"
      className="relative scroll-mt-24 overflow-x-clip px-4 py-16 md:py-24"
    >
      <Sticker
        name="handshake"
        width={200}
        rotate={-6}
        depth={0.7}
        drag
        className="top-10 right-4 hidden lg:block"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div data-reveal>
          <Kicker>{t("kicker")}</Kicker>
          <h2 id="schools-title" className="mt-2 max-w-[520px] heading-2">
            {t("title")}
          </h2>
          <div className="mt-8">
            <WhatsAppButton href={shopWhatsApp(wa("schoolQuote"))}>
              {t("cta")}
            </WhatsAppButton>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]" data-reveal>
          <Image
            src={paper.src}
            width={paper.width}
            height={paper.height}
            alt=""
            sizes="(min-width: 768px) 520px, 95vw"
            className="h-auto w-full"
          />
          {/* Paper area: x 14% to 87%, y 14% to 84% of the image. */}
          <ol className="absolute top-[18%] right-[17%] left-[18%] flex flex-col gap-4 md:gap-6">
            {steps.map((n) => (
              <li key={n} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink-deep bg-highlight heading-5 text-ink-deep"
                >
                  {n}
                </span>
                <div>
                  <p className="title-2 text-ink-deep md:heading-6">
                    {t(`step${n}`)}
                  </p>
                  <p className="hidden body-6 text-ink-deep/80 sm:block">
                    {t(`step${n}Body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
