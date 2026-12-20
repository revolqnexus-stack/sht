import { getTranslations } from "next-intl/server";

import { StickerFx } from "@/components/motion/sticker-fx.client";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileBar } from "@/components/site/mobile-bar";

import "./collage.css";

/** Site chrome (R4): skip link first, then header, main, footer, mobile bar. */
export default async function SiteLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const t = await getTranslations("a11y");

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded bg-highlight px-4 py-2 font-semibold text-ink-deep focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <MobileBar />
      <StickerFx />
    </>
  );
}
