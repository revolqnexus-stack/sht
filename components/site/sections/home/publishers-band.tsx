import { getTranslations } from "next-intl/server";

import { publishers } from "@/lib/config/publishers";
import { Link } from "@/lib/i18n/navigation";

import { ARROW, RunningHead } from "../../ui";

/**
 * Publishers (R8.7): two typeset marquees running in opposite directions.
 * Names only, never logos (A7). Pauses on hover and focus; a static wrapped
 * list under reduced motion.
 */
export async function PublishersBand({ number }: { number: string }) {
  const t = await getTranslations("home.pubs");
  const half = Math.ceil(publishers.length / 2);
  const rows = [publishers.slice(0, half), publishers.slice(half)];

  const row = (list: typeof publishers, reverse: boolean) => {
    const items = (hidden: boolean) => (
      <ul
        className="flex shrink-0 items-center"
        aria-hidden={hidden || undefined}
      >
        {list.map((p) => (
          <li key={p.name} className="flex items-center">
            <span className="px-6 font-serif text-3xl whitespace-nowrap text-forest md:px-10 md:text-5xl">
              {p.name}
            </span>
            <svg
              viewBox="0 0 12 12"
              className="size-2.5 text-brass"
              aria-hidden="true"
            >
              <path d="M6 0l2 6-2 6-2-6z" fill="currentColor" />
            </svg>
          </li>
        ))}
      </ul>
    );
    return (
      <div className="marquee">
        <div className={`marquee-track ${reverse ? "marquee-reverse" : ""}`}>
          {items(false)}
          {items(true)}
        </div>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="pubs-title"
      className="overflow-x-clip bg-ivory-2/70 py-16 md:py-20"
    >
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div
          className="mt-10 flex flex-wrap items-end justify-between gap-6"
          data-reveal
        >
          <h2 id="pubs-title" className="max-w-[640px] heading-2 text-forest">
            {t("title")}
          </h2>
          <Link href="/publishers" className="link-rule button-md text-forest">
            {t("all")}
            {ARROW}
          </Link>
        </div>
      </div>
      <div className="mt-10 flex flex-col gap-4 border-y border-charcoal/10 py-6 md:gap-6">
        {row(rows[0] ?? [], false)}
        {row(rows[1] ?? [], true)}
      </div>
      <p className="shell mt-6 annot text-muted">{t("note")}</p>
    </section>
  );
}
