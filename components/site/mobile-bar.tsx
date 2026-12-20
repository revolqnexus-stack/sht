import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { BackpackIcon, PhoneIcon, WhatsAppIcon } from "./icons";

/**
 * Sticky bottom bar below md (R4.2): Call, WhatsApp, Find My Kit. Padding
 * includes the device safe-area inset (needs viewport-fit=cover).
 */
export async function MobileBar() {
  const t = await getTranslations("mobileBar");
  const a11y = await getTranslations("a11y");
  const item =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-step--1 font-semibold";

  return (
    <nav
      id="mobile-bar"
      aria-label={a11y("quickActions")}
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-neutral-200 bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <a href={`tel:${business.phoneE164}`} className={item}>
        <PhoneIcon />
        {t("call")}
      </a>
      <a
        href={buildWhatsAppLink({ phone: business.whatsappE164 })}
        target="_blank"
        rel="noopener noreferrer"
        className={`${item} bg-whatsapp text-ink-deep`}
      >
        <WhatsAppIcon />
        {t("whatsapp")}
      </a>
      <Link href="/#kit-finder" className={`${item} bg-ink text-paper`}>
        <BackpackIcon />
        {t("findKit")}
      </Link>
    </nav>
  );
}
