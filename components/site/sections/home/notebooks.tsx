import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { stickers } from "@/lib/stickers";

import { shopWhatsApp } from "./shared";
import { Deckle } from "../../dividers";
import { Sticker } from "../../sticker";
import { HandNote, RunningHead, WhatsAppButton } from "../../ui";

/**
 * Custom notebooks (R8.5, static version), on forest. The four options from
 * the brief are typed onto the typewriter's sheet and repeated as a numbered
 * specification list.
 */
export async function Notebooks({ number = "03" }: { number?: string }) {
  const t = await getTranslations("home.notebooks");
  const wa = await getTranslations("whatsapp");
  const tw = stickers["typewriter-paper"];
  const specs = ["typed1", "typed2", "typed3", "typed4"] as const;

  return (
    <>
      <Deckle />
      <section
        aria-labelledby="notebooks-title"
        className="on-dark relative overflow-x-clip bg-forest py-24 text-ivory md:py-32"
      >
        <div className="shell">
          <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
          <div className="mt-10 grid items-center gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5" data-reveal>
              <h2 id="notebooks-title" className="heading-1">
                {t("title")}
              </h2>
              <p className="mt-6 max-w-[440px] body-3 text-mist">{t("body")}</p>
              <ol className="mt-10 border-t border-ivory/15">
                {specs.map((k, i) => (
                  <li
                    key={k}
                    className="flex items-baseline gap-5 border-b border-ivory/15 py-4"
                  >
                    <span className="annot text-brass">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="title-1 text-ivory">{t(k)}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-10">
                <WhatsAppButton
                  href={shopWhatsApp(wa("notebooks"))}
                  tone="ivory"
                >
                  {t("cta")}
                </WhatsAppButton>
              </div>
            </div>

            <div
              className="relative mx-auto w-full max-w-[440px] lg:col-span-6 lg:col-start-7"
              data-reveal
            >
              <Image
                src={tw.src}
                width={tw.width}
                height={tw.height}
                alt=""
                sizes="(min-width: 1024px) 440px, 88vw"
                className="cutout h-auto w-full"
              />
              {/* Sheet area: x 19% to 83%, y 2% to 44% of the image. */}
              <ul
                className="absolute top-[8%] right-[21%] left-[24%] flex flex-col gap-1 font-mono text-[11px] leading-5 text-charcoal sm:text-sm sm:leading-6"
                aria-hidden="true"
              >
                <li className="mb-2 text-oxblood">— {t("sheetHead")} —</li>
                {specs.map((k) => (
                  <li key={k}>{t(k)}</li>
                ))}
              </ul>
              <Sticker
                name="hand-pencil"
                width={170}
                rotate={-6}
                depth={0.6}
                drag
                className="-bottom-6 -left-8 z-10"
              />
              <HandNote
                rotate={5}
                className="absolute -top-8 right-0 !text-brass-light"
              >
                {t("note")}
              </HandNote>
            </div>
          </div>
        </div>
      </section>
      <Deckle edge="bottom" />
    </>
  );
}
