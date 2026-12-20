import Image from "next/image";

import { stickers, type StickerName } from "@/lib/stickers";

type StickerProps = {
  name: StickerName;
  /** Rendered width in px; height follows the image ratio. */
  width: number;
  /** Rotation in degrees. */
  rotate?: number;
  /** Parallax strength. 0 = static. Positive floats toward the pointer. */
  depth?: number;
  /** Visitors can pick it up and move it. */
  drag?: boolean;
  /** Meaningful stickers get alt text; decorative ones stay empty. */
  alt?: string;
  className?: string;
  preload?: boolean;
  sizes?: string;
};

export function Sticker({
  name,
  width,
  rotate = 0,
  depth = 0,
  drag = false,
  alt = "",
  className = "",
  preload = false,
  sizes,
}: StickerProps) {
  const s = stickers[name];
  return (
    <span
      className={`sticker ${drag ? "sticker-drag" : ""} ${className}`}
      // Full size at 1280px viewports, shrinking to 55% on phones.
      style={
        {
          "--r": `${rotate}deg`,
          width: `clamp(${Math.round(width * 0.55)}px, ${(width / 12.8).toFixed(2)}vw, ${width}px)`,
        } as React.CSSProperties
      }
      data-depth={depth || undefined}
      data-drag={drag || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <Image
        src={s.src}
        width={s.width}
        height={s.height}
        alt={alt}
        draggable={false}
        preload={preload}
        sizes={sizes ?? `${width}px`}
        className="h-auto w-full select-none"
      />
    </span>
  );
}
