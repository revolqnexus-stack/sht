import Image from "next/image";

import type { AppLocale } from "@/lib/i18n/routing";
import { photos, type PhotoName } from "@/lib/images";

import { WhatsAppIcon } from "./icons";

import type { CSSProperties, ReactNode } from "react";

/** "§ 02   For schools ............ Proddatur" */
export function RunningHead({
  number,
  title,
  aside,
  id,
}: {
  number: string;
  title: string;
  aside?: string;
  id?: string;
}) {
  return (
    <div className="running-head annot">
      <span aria-hidden="true">§ {number}</span>
      <h2 id={id} className="annot !font-mono text-current">
        {title}
      </h2>
      <span className="fill" aria-hidden="true" />
      {aside && (
        <span className="hidden sm:inline" aria-hidden="true">
          {aside}
        </span>
      )}
    </div>
  );
}

/** A photograph mounted on archival card, with a figure caption. */
export function Print({
  photo,
  locale,
  sizes,
  rotate = 0,
  ratio = "4 / 5",
  caption,
  number,
  preload,
  className = "",
}: {
  photo: PhotoName;
  locale: AppLocale;
  sizes: string;
  rotate?: number;
  ratio?: string;
  caption?: string;
  number?: string;
  preload?: boolean;
  className?: string;
}) {
  const p = photos[photo];
  return (
    <figure
      className={`print ${className}`}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
    >
      <div className="print-img" style={{ aspectRatio: ratio }}>
        <Image
          src={p.src}
          alt={p.alt[locale]}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      </div>
      {(caption || number) && (
        <figcaption className="annot">
          <span>{caption}</span>
          {number && <span>{number}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** Small archival tag: "Cat. No. 014". */
export function Label({
  children,
  rotate = 0,
  brass = false,
  className = "",
}: {
  children: ReactNode;
  rotate?: number;
  brass?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`label annot ${brass ? "label-brass" : ""} ${className}`}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
    >
      {children}
    </span>
  );
}

/**
 * Circular rubber stamp. Text on a path around the rim, a centre mark, and an
 * ink-texture mask so it reads as pressed, not printed. Business name and
 * location only; no invented dates.
 */
export function Stamp({
  rim,
  centre,
  size = 132,
  rotate = -9,
  className = "",
}: {
  rim: string;
  centre: string;
  size?: number;
  rotate?: number;
  className?: string;
}) {
  const id = `stamp-${rim.length}-${centre.length}`;
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      aria-hidden="true"
      className={`stamp ${className}`}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
    >
      <defs>
        <path
          id={`${id}-p`}
          d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"
        />
        <filter id={`${id}-f`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="3"
          />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id}-f)`} fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="94" strokeWidth="4" />
        <circle cx="100" cy="100" r="58" strokeWidth="1.5" />
        <text
          fill="currentColor"
          stroke="none"
          fontFamily="var(--font-mono-stack)"
          fontSize="15"
          letterSpacing="3.2"
          fontWeight="600"
        >
          <textPath href={`#${id}-p`} startOffset="0">
            {rim}
          </textPath>
        </text>
        <text
          x="100"
          y="108"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontFamily="var(--font-serif-stack)"
          fontSize="26"
          fontWeight="500"
        >
          {centre}
        </text>
      </g>
    </svg>
  );
}

/** Brush underline drawn beneath a phrase. */
export function Drawn({ children }: { children: ReactNode }) {
  return (
    <span className="underline-drawn">
      {children}
      <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M3 13 C 60 6, 120 4, 180 8 S 270 15, 297 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={1}
        />
      </svg>
    </span>
  );
}

/** Handwritten margin note in oxblood. */
export function HandNote({
  children,
  rotate = -4,
  className = "",
}: {
  children: ReactNode;
  rotate?: number;
  className?: string;
}) {
  return (
    <span
      className={`note-hand ${className}`}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

const ARROW = (
  <span className="arrow" aria-hidden="true">
    →
  </span>
);

/** Primary WhatsApp action: forest pill with the WhatsApp mark. */
export function WhatsAppButton({
  href,
  children,
  tone = "forest",
}: {
  href: string;
  children: ReactNode;
  tone?: "forest" | "ivory";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn button-md ${tone === "ivory" ? "btn-ivory" : "btn-forest"}`}
    >
      <WhatsAppIcon width={18} height={18} />
      {children}
    </a>
  );
}

export { ARROW };

/** Splits text into words for the word-by-word ink reveal ([data-words]). */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="word">{word}</span>{" "}
    </span>
  ));
}
