import type { StickerName } from "@/lib/stickers";

import { Sticker } from "./sticker";

import type { ReactNode } from "react";

type HeroSticker = {
  name: StickerName;
  width: number;
  rotate?: number;
  className: string;
};

/**
 * Inner page hero (French Toast `page-hero`): dark band with a grain texture,
 * a short eyebrow with a rule, a two-part heading whose second line is in
 * highlighter yellow, and a muted subline. Stickers sit on the right.
 */
export function PageHero({
  eyebrow,
  title,
  accent,
  sub,
  stickers = [],
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  sub: string;
  stickers?: HeroSticker[];
  children?: ReactNode;
}) {
  return (
    <section className="page-hero relative overflow-x-clip bg-ink-deep px-6 pt-36 pb-20 text-paper md:pt-44 md:pb-24">
      {stickers.map((s) => (
        <Sticker
          key={s.name}
          name={s.name}
          width={s.width}
          rotate={s.rotate}
          depth={0.8}
          drag
          className={s.className}
        />
      ))}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="eyebrow caption-3 tracking-widest text-highlight uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-6 max-w-[680px] heading-1">
          <span className="rise">
            <span style={{ "--i": 0 } as React.CSSProperties}>{title}</span>
          </span>
          {accent && (
            <span className="rise">
              <span
                className="text-highlight"
                style={{ "--i": 1 } as React.CSSProperties}
              >
                {accent}
              </span>
            </span>
          )}
        </h1>
        <p className="mt-6 max-w-[480px] body-3 text-paper/60 md:text-lg md:leading-7">
          {sub}
        </p>
        {children && (
          <div className="mt-8 flex flex-wrap gap-3">{children}</div>
        )}
      </div>
    </section>
  );
}

/** Section wrapper with an eyebrow heading (French Toast `section-eyebrow`). */
export function PageSection({
  id,
  title,
  tone = "paper",
  children,
}: {
  id: string;
  title: string;
  tone?: "paper" | "paper-2" | "ruled";
  children: ReactNode;
}) {
  const bg =
    tone === "paper-2" ? "bg-paper-2" : tone === "ruled" ? "ruled" : "bg-paper";
  return (
    <section
      aria-labelledby={id}
      className={`relative overflow-x-clip px-6 py-16 md:py-24 ${bg}`}
    >
      <div className="mx-auto max-w-6xl" data-reveal>
        <h2
          id={id}
          className="eyebrow caption-3 tracking-widest text-margin-red uppercase"
        >
          {title}
        </h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

/** Rounded info card that lifts on hover (French Toast `VisitInfoCard`). */
export function InfoCard({
  icon,
  title,
  children,
}: {
  icon: StickerName;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="info-card flex h-full flex-col gap-4 rounded-3xl border border-ink/10 bg-[#fffdf7] p-8">
      <span className="info-card-icon relative flex size-16 items-center justify-center rounded-full bg-highlight/30">
        <Sticker name={icon} width={52} className="!relative !w-12" />
      </span>
      <h3 className="heading-6">{title}</h3>
      <div className="body-6 text-neutral-700">{children}</div>
    </div>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
  );
}

/** Three numbered steps joined by a dashed line. */
export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="steps grid gap-8 md:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step.title} className="relative flex flex-col gap-3">
          <span
            aria-hidden="true"
            className="relative z-10 flex size-12 items-center justify-center rounded-full border-2 border-ink-deep bg-highlight heading-5 text-ink-deep"
          >
            {i + 1}
          </span>
          <h3 className="heading-6">{step.title}</h3>
          <p className="body-6 text-neutral-700">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** FAQ accordion on <details>, works without JavaScript. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="mx-auto max-w-3xl divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-[#fffdf7]">
      {items.map((item) => (
        <details key={item.q} className="faq group px-6 md:px-8">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 title-2 [&::-webkit-details-marker]:hidden">
            {item.q}
            <span
              aria-hidden="true"
              className="faq-plus relative size-5 shrink-0"
            />
          </summary>
          <p className="pb-6 body-3 text-neutral-700">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
