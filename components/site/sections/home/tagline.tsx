import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { photos } from "@/lib/images";

import { Words } from "../../ui";

/**
 * Tagline as a cinematic plate: a full-bleed photograph under a forest
 * veil, the line inking in word by word as it crosses the screen.
 */
export async function Tagline() {
  const t = await getTranslations("home");
  const photo = photos.readingLight;

  return (
    <section className="tagline relative isolate flex min-h-[78svh] items-center overflow-hidden py-24 text-ivory">
      <Image
        src={photo.src}
        alt=""
        fill
        sizes="100vw"
        className="tagline-img -z-10 object-cover"
      />
      <div className="shell">
        <p className="annot text-brass">{t("taglineSign")}</p>
        <p
          className="tagline-text mt-8 max-w-[1000px] font-serif text-[clamp(2.25rem,1rem+4.6vw,5.25rem)] leading-[1.02] tracking-[-0.03em]"
          data-words
        >
          <Words text={t("tagline")} />
        </p>
      </div>
    </section>
  );
}
