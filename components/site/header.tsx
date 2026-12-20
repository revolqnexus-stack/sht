import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { SearchIcon } from "./icons";
import { LanguageToggle } from "./language-toggle";
import { ScrollProgress } from "./scroll-progress";
import { SiteNav } from "./site-nav.client";

export const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/schools", key: "schools" },
  { href: "/notebooks", key: "notebooks" },
  { href: "/shop", key: "shop" },
  { href: "/publishers", key: "publishers" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

/** Header (R4.1, R4.4): translated labels for the client nav, plus progress bar. */
export async function Header() {
  const t = await getTranslations();

  return (
    <header>
      <ScrollProgress />
      <SiteNav
        siteName={t("meta.siteName")}
        place={t("header.place")}
        items={NAV_ITEMS.map(({ href, key }) => ({
          href,
          label: t(`nav.${key}`),
        }))}
        whatsappHref={buildWhatsAppLink({ phone: business.whatsappE164 })}
        whatsappLabel={t("header.whatsapp")}
        menuOpenLabel={t("header.openMenu")}
        menuCloseLabel={t("header.closeMenu")}
        navLabel={t("a11y.mainNav")}
        drawerMeta={t("header.drawerMeta")}
        tools={
          <>
            <Link
              href="/shop"
              aria-label={t("header.search")}
              className="nav-tool inline-flex size-11 items-center justify-center rounded-full"
            >
              <SearchIcon width={17} height={17} />
            </Link>
            <LanguageToggle className="nav-tool inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium" />
          </>
        }
      />
    </header>
  );
}
