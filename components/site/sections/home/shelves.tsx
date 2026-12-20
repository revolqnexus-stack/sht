import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { stickers, type StickerName } from "@/lib/stickers";

import { Kicker } from "./shared";
import { Sticker } from "../../sticker";

const NOTES: { key: string; note: StickerName; rotate: number }[] = [
  { key: "exam", note: "note-lined", rotate: -3 },
  { key: "textbooks", note: "note-clip", rotate: 2 },
  { key: "english", note: "note-grid", rotate: -2 },
  { key: "novels", note: "note-kraft", rotate: 3 },
  { key: "notebooks", note: "note-clip-2", rotate: -4 },
  { key: "stationery", note: "note-crumpled", rotate: 2 },
];

/** Categories (R8.8): the retail lines from the brief, written on paper notes. */
export async function Shelves() {
  const t = await getTranslations("home.shelves");

  return (
    <section
      aria-labelledby="shelves-title"
      className="relative overflow-x-clip bg-paper-2 px-4 py-16 md:py-24"
    >
      <Sticker
        name="pen-black"
        width={70}
        rotate={-28}
        depth={0.8}
        drag
        className="top-10 right-[8%] hidden md:block"
      />
      <Sticker
        name="cactus"
        width={110}
        rotate={6}
        depth={0.5}
        drag
        className="bottom-6 left-2 hidden md:block"
      />

      <div className="mx-auto max-w-6xl" data-reveal>
        <Kicker>{t("kicker")}</Kicker>
        <h2 id="shelves-title" className="mt-2 heading-2">
          {t("title")}
        </h2>

        <ul className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-8">
          {NOTES.map(({ key, note, rotate }) => {
            const img = stickers[note];
            return (
              <li
                key={key}
                className="note relative"
                style={{ "--r": `${rotate}deg` } as React.CSSProperties}
              >
                <Image
                  src={img.src}
                  width={img.width}
                  height={img.height}
                  alt=""
                  sizes="(min-width: 768px) 30vw, 45vw"
                  className="h-auto w-full drop-shadow-[3px_5px_0_rgb(18_28_64/0.18)]"
                />
                <span className="absolute inset-0 flex items-center justify-center p-[14%] text-center font-hand text-2xl leading-tight font-bold text-ink md:text-4xl">
                  {t(key)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
