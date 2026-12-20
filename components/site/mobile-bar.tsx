import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { BackpackIcon, PhoneIcon, WhatsAppIcon } from "./icons";

/**
 * Sticky bottom bar below md (R4.2): Call, WhatsApp, Find My Kit. An ivory
 * tray with a hairline top; WhatsApp is the forest centre key. Padding
 * includes the device safe-area inset.
 */
export async function MobileBar() {
  const t = await getTranslations("mobileBar");
  const a11y = await getTranslations("a11y");
  const item =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium";

  return (
    <nav
      id="mobile-bar"
      aria-label={a11y("quickActions")}
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-charcoal/10 bg-ivory/95 px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <a href={`tel:${business.phoneE164}`} className={`${item} text-charcoal`}>
        <PhoneIcon width={18} height={18} />
        {t("call")}
      </a>
      <a
        href={buildWhatsAppLink({ phone: business.whatsappE164 })}
        target="_blank"
        rel="noopener noreferrer"
        className={`${item} rounded-full bg-forest text-ivory`}
      >
        <WhatsAppIcon width={18} height={18} />
        {t("whatsapp")}
      </a>
      <Link href="/#kit-finder" className={`${item} text-charcoal`}>
        <BackpackIcon width={18} height={18} />
        {t("findKit")}
      </Link>
    </nav>
  );
}
