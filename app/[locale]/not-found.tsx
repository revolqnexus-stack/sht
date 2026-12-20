import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

/**
 * Localized 404. Rendered for notFound() anywhere under [locale], including
 * the [...rest] catch-all. Kept outside the (site) chrome on purpose: it must
 * render even when the header or footer data fails.
 *
 * Known issue: Next.js 16.5 serves notFound() from a page as an empty
 * `__next_error__` HTML shell; this UI renders after hydration. Status 404
 * and noindex are correct. https://github.com/vercel/next.js/issues/100596
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-4 py-16">
      <h1>{t("title")}</h1>
      <p className="text-neutral-700">{t("body")}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-paper"
        >
          {t("home")}
        </Link>
        <a
          href={buildWhatsAppLink({ phone: business.whatsappE164 })}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full bg-whatsapp px-5 font-semibold text-ink-deep"
        >
          {t("whatsapp")}
        </a>
      </div>
    </main>
  );
}
