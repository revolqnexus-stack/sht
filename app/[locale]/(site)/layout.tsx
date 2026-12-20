import { getTranslations } from "next-intl/server";

import { StickerFx } from "@/components/motion/sticker-fx.client";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileBar } from "@/components/site/mobile-bar";

import "./identity.css";

/** Site chrome (R4): skip link first, then header, main, footer, mobile bar. */
export default async function SiteLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const t = await getTranslations("a11y");

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-forest px-5 py-3 text-sm font-medium text-ivory focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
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
