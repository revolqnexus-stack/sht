import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import type { AppLocale } from "@/lib/i18n/routing";
import { photos, type PhotoName } from "@/lib/images";
import type { StickerName } from "@/lib/stickers";

import { Sticker } from "./sticker";
import { HandNote, Label, RunningHead } from "./ui";

import type { ReactNode } from "react";

/**
 * Inner page opening spread. Left: section number, a large serif title whose
 * second line is oxblood, and a lead paragraph. Right: one mounted photograph
 * with a single catalogue cutout and a label. Pages without a photograph get
 * a text-only spread.
 */
export async function PageHero({
  number,
  eyebrow,
  title,
  accent,
  sub,
  photo,
  caption,
  sticker,
  label,
  note,
  children,
}: {
  number: string;
  eyebrow: string;
  title: string;
  accent?: string;
  sub: string;
  photo?: PhotoName;
  caption?: string;
  sticker?: {
    name: StickerName;
    width: number;
    rotate?: number;
    className: string;
  };
  label?: string;
  note?: string;
  children?: ReactNode;
}) {
  const locale = (await getLocale()) as AppLocale;
  const a = await getTranslations("annot");
  const p = photo ? photos[photo] : null;

  return (
    <section className="page-cover relative flex flex-col overflow-x-clip lg:block lg:min-h-[86svh]">
      <div className="shell relative z-10 order-1 pt-28 pb-10 md:pt-36 lg:flex lg:min-h-[86svh] lg:flex-col lg:justify-end lg:pb-16">
        <p className="flex items-center gap-3 annot text-muted lg:absolute lg:top-36">
          <span className="text-oxblood">§ {number}</span>
          <span className="h-px w-8 bg-charcoal/25" aria-hidden="true" />
          {eyebrow}
        </p>
        <div
          className={
            p
              ? "mt-8 lg:mt-0 lg:max-w-[58vw]"
              : "mt-8 lg:mt-0 lg:max-w-[1000px]"
          }
        >
          <h1 className="display text-forest">
            <span className="rise">
              <span style={{ "--i": 0 } as React.CSSProperties}>{title}</span>
            </span>
            {accent && (
              <span className="rise">
                <span
                  className="text-oxblood"
                  style={{ "--i": 1 } as React.CSSProperties}
                >
                  {accent}
                </span>
              </span>
            )}
          </h1>
          <p className="mt-6 max-w-[500px] body-1 text-muted">{sub}</p>
          {children && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {children}
            </div>
          )}
        </div>
      </div>

      {p && (
        <div className="bleed-photo relative order-2 mx-5 aspect-[16/11] sm:mx-10 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[62vw] lg:mx-0 lg:aspect-auto">
          <Image
            src={p.src}
            alt={p.alt[locale]}
            fill
            preload
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="hero-photo-img object-cover"
          />
          {caption && (
            <span className="absolute right-4 bottom-4 z-10 annot text-ivory/85 lg:right-8 lg:bottom-8">
              {a("fig")} 1 — {caption}
            </span>
          )}
          {label && (
            <Label
              brass
              rotate={-3}
              className="absolute top-4 left-4 z-10 lg:top-36"
            >
              {label}
            </Label>
          )}
          {note && (
            <HandNote
              rotate={-5}
              className="absolute bottom-6 left-6 z-10 !text-ivory"
            >
              {note}
            </HandNote>
          )}
        </div>
      )}
      {p && sticker && (
        <Sticker
          name={sticker.name}
          width={sticker.width}
          rotate={sticker.rotate}
          depth={0.6}
          drag
          className="bottom-[12%] left-[calc(62vw-60px)] z-20 hidden lg:block"
        />
      )}
    </section>
  );
}

/** A numbered section with a running head. */
export function PageSection({
  id,
  number,
  title,
  aside,
  tone = "canvas",
  children,
}: {
  id: string;
  number: string;
  title: string;
  aside?: string;
  tone?: "canvas" | "card" | "forest";
  children: ReactNode;
}) {
  const bg =
    tone === "card"
      ? "bg-ivory-2/70"
      : tone === "forest"
        ? "on-dark bg-forest text-ivory"
        : "";
  return (
    <section
      aria-labelledby={id}
      className={`relative overflow-x-clip py-16 md:py-20 ${bg}`}
    >
      <div className="shell">
        <RunningHead number={number} title={title} aside={aside} id={id} />
        <div className="mt-10" data-reveal>
          {children}
        </div>
      </div>
    </section>
  );
}

/** Catalogue entry: number, cutout specimen, serif title, short text. */
export async function Entry({
  index,
  icon,
  title,
  children,
}: {
  index: number;
  icon: StickerName;
  title: string;
  children: ReactNode;
}) {
  const a = await getTranslations("annot");
  return (
    <div className="group relative flex h-full flex-col border-t border-charcoal/20 pt-5">
      <div className="flex items-start justify-between">
        <span className="annot text-oxblood">
          {a("no")} {String(index).padStart(2, "0")}
        </span>
        <span className="relative block h-20 w-20 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:rotate-2">
          <Sticker name={icon} width={80} className="!relative !w-20" />
        </span>
      </div>
      <h3 className="mt-4 heading-4 text-forest">{title}</h3>
      <div className="mt-3 body-6 text-muted">{children}</div>
    </div>
  );
}

export function EntryGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {children}
    </div>
  );
}

/** Three numbered steps with large serif numerals. */
export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="flex flex-col border-t border-charcoal/20 pt-6"
        >
          <span
            aria-hidden="true"
            className="font-serif text-6xl leading-none text-oxblood"
          >
            {i + 1}
          </span>
          <h3 className="mt-6 heading-4 text-forest">{step.title}</h3>
          <p className="mt-3 max-w-[320px] body-6 text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** FAQ on <details>, works without JavaScript. */
export function Faq({
  items,
  bare = false,
}: {
  items: { q: string; a: string }[];
  bare?: boolean;
}) {
  return (
    <div className={bare ? "" : "grid gap-10 lg:grid-cols-12"}>
      <div className={bare ? "" : "lg:col-span-8 lg:col-start-5"}>
        <div className="border-t border-charcoal/20">
          {items.map((item, i) => (
            <details
              key={item.q}
              className="faq group border-b border-charcoal/20"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-baseline gap-5 py-6 transition-colors duration-300 hover:text-oxblood [&::-webkit-details-marker]:hidden">
                <span className="annot text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 heading-4 text-forest group-hover:text-oxblood">
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className="faq-plus relative size-4 shrink-0 self-center text-charcoal"
                />
              </summary>
              <p className="max-w-[600px] pb-8 pl-10 body-3 text-muted">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
