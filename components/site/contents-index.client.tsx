"use client";

import Image from "next/image";
import { useState } from "react";

import { WhatsAppIcon } from "./icons";

export type ContentsEntry = {
  title: string;
  href: string;
  photo: { src: string; alt: string };
  plate: string;
};

/**
 * Table of contents with a live plate: hovering or focusing a row brings its
 * photograph forward on the right. On phones each row carries its own
 * thumbnail and the plate is hidden.
 */
export function ContentsIndex({
  entries,
  enquire,
}: {
  entries: ContentsEntry[];
  enquire: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <ol className="lg:col-span-7">
        {entries.map((e, i) => (
          <li
            key={e.title}
            className="border-b border-charcoal/15 first:border-t"
          >
            <a
              href={e.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-active={active === i}
              className="contents-row group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4 sm:grid-cols-[2.5rem_1fr_auto] md:py-6"
            >
              <span className="relative block aspect-square overflow-hidden rounded-md sm:hidden">
                <Image
                  src={e.photo.src}
                  alt=""
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </span>
              <span className="hidden annot text-oxblood sm:block">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="contents-title block font-serif text-2xl leading-tight tracking-[-0.02em] text-forest md:text-[2.6rem]">
                  {e.title}
                </span>
                <span className="mt-1 flex items-center gap-2 annot text-muted">
                  <WhatsAppIcon width={12} height={12} />
                  {enquire}
                </span>
              </span>
              <span
                className="contents-arrow text-2xl text-forest"
                aria-hidden="true"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ol>

      <div
        className="relative hidden lg:col-span-5 lg:block"
        aria-hidden="true"
      >
        <div className="sticky top-28">
          <div
            className="print"
            style={{ "--r": "1.5deg" } as React.CSSProperties}
          >
            <div
              className="print-img relative"
              style={{ aspectRatio: "4 / 5" }}
            >
              {entries.map((e, i) => (
                <Image
                  key={e.title}
                  src={e.photo.src}
                  alt=""
                  fill
                  sizes="420px"
                  className={`contents-plate object-cover ${active === i ? "is-active" : ""}`}
                />
              ))}
            </div>
            <figcaption className="annot">
              <span>{entries[active]?.title}</span>
              <span>{entries[active]?.plate}</span>
            </figcaption>
          </div>
        </div>
      </div>
    </div>
  );
}
