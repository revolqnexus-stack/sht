import { getTranslations } from "next-intl/server";

/** Slow serif marquee on forest: the shop's lines of business from the brief. */
export async function TrustStrip() {
  const m = await getTranslations("home.marquee");
  const words = (["a", "b", "c", "d", "e"] as const).map((k) => m(k));

  const row = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {words.map((word) => (
        <li key={word} className="flex items-center">
          <span className="px-8 heading-2 whitespace-nowrap text-ivory md:px-12">
            {word}
          </span>
          <svg
            viewBox="0 0 12 12"
            className="size-3 text-brass"
            aria-hidden="true"
          >
            <path d="M6 0l2 6-2 6-2-6z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee bg-forest py-6 md:py-8">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
