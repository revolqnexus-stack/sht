import { getTranslations } from "next-intl/server";

import { Words } from "../../ui";

/** Tagline reveal: words ink in one by one as they cross the trigger line. */
export async function Tagline() {
  const t = await getTranslations("home");

  return (
    <section className="py-16 md:py-24">
      <div className="shell flex flex-col items-center text-center">
        <svg
          viewBox="0 0 120 24"
          className="h-6 w-28 text-brass"
          aria-hidden="true"
        >
          <path d="M2 12h44M74 12h44" stroke="currentColor" strokeWidth="1" />
          <path d="M60 4l5 8-5 8-5-8z" fill="currentColor" />
          <circle cx="50" cy="12" r="1.6" fill="currentColor" />
          <circle cx="70" cy="12" r="1.6" fill="currentColor" />
        </svg>
        <p className="mt-8 max-w-[920px] heading-1 text-forest" data-words>
          <Words text={t("tagline")} />
        </p>
        <p className="mt-10 annot text-muted">{t("taglineSign")}</p>
      </div>
    </section>
  );
}
