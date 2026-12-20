import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { MenuIcon, SearchIcon, WhatsAppIcon } from "./icons";
import { LanguageToggle } from "./language-toggle";
import { ScrollProgress } from "./scroll-progress";

export const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/schools", key: "schools" },
  { href: "/notebooks", key: "notebooks" },
  { href: "/shop", key: "shop" },
  { href: "/publishers", key: "publishers" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

/**
 * Sticky header (R4.1): wordmark, nav, search entry, language toggle,
 * WhatsApp. Below md the nav collapses into a <details> menu, which works
 * without JavaScript.
 */
export async function Header() {
  const t = await getTranslations();
  const whatsapp = buildWhatsAppLink({ phone: business.whatsappE164 });

  const navLinks = NAV_ITEMS.map(({ href, key }) => (
    <li key={key}>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center rounded px-2 font-medium hover:underline hover:decoration-highlight hover:decoration-4 hover:underline-offset-4"
      >
        {t(`nav.${key}`)}
      </Link>
    </li>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
        {/* Wordmark placeholder until the logo arrives (Open Question 11). */}
        <Link
          href="/"
          className="mr-auto font-heading text-step-1 leading-none font-extrabold text-ink"
        >
          {t("meta.siteName")}
        </Link>

        <nav aria-label={t("a11y.mainNav")} className="hidden lg:block">
          <ul className="flex items-center gap-1">{navLinks}</ul>
        </nav>

        <Link
          href="/shop"
          aria-label={t("header.search")}
          className="inline-flex size-11 items-center justify-center rounded-full hover:bg-paper-2"
        >
          <SearchIcon />
        </Link>

        <LanguageToggle className="inline-flex min-h-11 items-center rounded-full border border-ink px-3 font-semibold hover:bg-paper-2" />

        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden min-h-11 items-center gap-2 rounded-full bg-whatsapp px-4 font-semibold text-ink-deep hover:brightness-95 md:inline-flex"
        >
          <WhatsAppIcon />
          {t("header.whatsapp")}
        </a>

        <details className="group relative lg:hidden">
          <summary
            aria-label={t("header.openMenu")}
            className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-paper-2 [&::-webkit-details-marker]:hidden"
          >
            <MenuIcon />
          </summary>
          <nav
            aria-label={t("a11y.mainNav")}
            className="absolute right-0 mt-2 w-56 rounded-lg border border-neutral-200 bg-paper p-2 shadow-[4px_4px_0_var(--ink)]"
          >
            <ul className="flex flex-col">{navLinks}</ul>
          </nav>
        </details>
      </div>
      <ScrollProgress />
    </header>
  );
}
