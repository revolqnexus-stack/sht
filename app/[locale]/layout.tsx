import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { preload } from "react-dom";

import { fontVariables, TELUGU_FONT_URL } from "@/lib/fonts";
import { routing } from "@/lib/i18n/routing";
import { siteUrl } from "@/lib/seo/metadata";

import type { Metadata, Viewport } from "next";
import "./globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("siteName"), template: `%s | ${t("siteName")}` },
    description: t("tagline"),
  };
}

export const viewport: Viewport = {
  themeColor: "#f4f0e6",
  // Lets the mobile bottom bar extend under the home indicator (safe areas).
  viewportFit: "cover",
};

/** Site root layout (R3.5): <html lang> per locale, fonts, intl provider. */
export default async function LocaleLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  // Telugu font: preloaded on te pages only (R2.4).
  if (locale === "te") {
    preload(TELUGU_FONT_URL, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
