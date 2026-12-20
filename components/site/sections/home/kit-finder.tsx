import { getTranslations } from "next-intl/server";

import { shopWhatsApp, WhatsAppButton } from "./shared";
import { Sticker } from "../../sticker";

/**
 * Kit finder (R8.3, A5). No live kits yet, so this is the empty state: a
 * prefilled WhatsApp message instead of the school and class pickers.
 */
export async function KitFinder() {
  const t = await getTranslations("home.kit");
  const wa = await getTranslations("whatsapp");

  return (
    <section
      id="kit-finder"
      aria-labelledby="kit-title"
      className="relative scroll-mt-24 overflow-x-clip px-4 py-16 md:py-24"
      data-reveal
    >
      <div className="relative mx-auto flex max-w-4xl flex-col items-start gap-6 rounded-3xl border-2 border-ink-deep bg-paper-2 p-8 shadow-[8px_8px_0_var(--ink-deep)] md:p-12">
        <Sticker
          name="magnifier-hand"
          width={170}
          rotate={12}
          depth={0.7}
          drag
          className="-top-12 -right-6 md:-right-12"
        />
        <h2 id="kit-title" className="max-w-[480px] heading-3">
          {t("title")}
        </h2>
        <p className="max-w-[480px] body-3 text-neutral-700">{t("body")}</p>
        <WhatsAppButton href={shopWhatsApp(wa("kitEnquiry"))}>
          {t("cta")}
        </WhatsAppButton>
      </div>
    </section>
  );
}
