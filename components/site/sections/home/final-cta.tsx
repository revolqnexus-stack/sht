import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { stickers } from "@/lib/stickers";

import { shopWhatsApp, WhatsAppButton } from "./shared";
import { PhoneIcon } from "../../icons";
import { Sticker } from "../../sticker";

/** Final CTA (R8.11): WhatsApp and Call, with a spinning record. */
export async function FinalCta() {
  const t = await getTranslations("home.final");
  const wa = await getTranslations("whatsapp");
  const vinyl = stickers.vinyl;

  return (
    <section
      aria-labelledby="final-title"
      className="relative overflow-x-clip bg-highlight px-4 py-16 text-ink-deep md:py-24"
    >
      <div className="pointer-events-none absolute -top-24 -right-32 w-[360px] opacity-90 md:-right-16 md:w-[480px]">
        <Image
          src={vinyl.src}
          width={vinyl.width}
          height={vinyl.height}
          alt=""
          sizes="480px"
          className="spin h-auto w-full"
        />
      </div>
      <Sticker
        name="megaphone-bolt"
        width={190}
        rotate={-12}
        depth={0.8}
        drag
        className="bottom-4 left-[52%] hidden md:block"
      />

      <div className="relative mx-auto max-w-6xl" data-reveal>
        <h2 id="final-title" className="max-w-[620px] heading-2">
          {t("title")}
        </h2>
        <p className="mt-4 max-w-[480px] body-3">{t("body")}</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <WhatsAppButton href={shopWhatsApp(wa("general"))} size="lg">
            {t("whatsapp")}
          </WhatsAppButton>
          <a
            href={`tel:${business.phoneE164}`}
            className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink-deep bg-paper px-6 py-3 button-lg"
          >
            <PhoneIcon />
            {t("call")}
          </a>
        </div>
      </div>
    </section>
  );
}
