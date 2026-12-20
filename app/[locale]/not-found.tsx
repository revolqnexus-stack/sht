import { getTranslations } from "next-intl/server";

import { business } from "@/lib/config/business";
import { Link } from "@/lib/i18n/navigation";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import "./(site)/identity.css";

/**
 * Localized 404, set as a missing catalogue entry. Kept outside the (site)
 * chrome on purpose: it must render even when the header or footer fails.
 *
 * Known issue: Next.js 16.5 serves notFound() from a page as an empty
 * `__next_error__` HTML shell; this UI renders after hydration. Status 404
 * and noindex are correct. https://github.com/vercel/next.js/issues/100596
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <main className="shell flex min-h-dvh flex-col justify-center py-24">
      <p className="annot text-oxblood">404 · {t("entry")}</p>
      <h1 className="mt-6 max-w-[760px] display text-forest">{t("title")}</h1>
      <p className="mt-6 max-w-[460px] body-1 text-muted">{t("body")}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-forest button-md">
          {t("home")}
        </Link>
        <a
          href={buildWhatsAppLink({ phone: business.whatsappE164 })}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-line button-md"
        >
          {t("whatsapp")}
        </a>
      </div>
    </main>
  );
}
