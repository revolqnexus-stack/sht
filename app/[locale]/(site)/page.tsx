import { getTranslations } from "next-intl/server";

// Temporary home page. The real home sections arrive in Phase 1.
export default async function Home() {
  const t = await getTranslations("meta");
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1>{t("siteName")}</h1>
      <p className="mt-4 text-neutral-700">{t("tagline")}</p>
      <div id="kit-finder" />
    </div>
  );
}
