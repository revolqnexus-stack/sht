import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { stickers } from "@/lib/stickers";

import { shopWhatsApp, WhatsAppButton } from "./shared";
import { Sticker } from "../../sticker";

/**
 * Custom notebooks (R8.5, static version). The options are typed onto the
 * typewriter's blank sheet. The scroll-pinned cover story comes with the
 * motion system (R6).
 */
export async function Notebooks() {
  const t = await getTranslations("home.notebooks");
  const wa = await getTranslations("whatsapp");
  const tw = stickers["typewriter-paper"];

  return (
    <section
      aria-labelledby="notebooks-title"
      className="relative overflow-x-clip bg-ink-deep px-4 py-16 text-paper md:py-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div data-reveal>
          <p className="caption-3 tracking-widest text-highlight uppercase">
            {t("kicker")}
          </p>
          <h2 id="notebooks-title" className="mt-2 max-w-[520px] heading-2">
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[480px] body-3 text-paper/80">{t("body")}</p>
          <div className="mt-8">
            <WhatsAppButton href={shopWhatsApp(wa("notebooks"))}>
              {t("cta")}
            </WhatsAppButton>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[420px]" data-reveal>
          <Sticker
            name="hand-pencil"
            width={180}
            rotate={-8}
            depth={0.9}
            drag
            className="-bottom-8 -left-10 z-10"
          />
          <Image
            src={tw.src}
            width={tw.width}
            height={tw.height}
            alt=""
            sizes="(min-width: 768px) 420px, 90vw"
            className="h-auto w-full"
          />
          {/* Sheet area: x 19% to 83%, y 2% to 44% of the image. */}
          <ul className="absolute top-[7%] right-[21%] left-[23%] h-[36%] space-y-2 font-mono text-sm leading-6 text-ink-deep md:text-base">
            {(["typed1", "typed2", "typed3", "typed4"] as const).map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
