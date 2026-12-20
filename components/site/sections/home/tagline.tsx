import { getTranslations } from "next-intl/server";

import { Words } from "./shared";
import { Sticker } from "../../sticker";

/** Tagline reveal: words ink in one by one as they cross the trigger line. */
export async function Tagline() {
  const t = await getTranslations("home");

  return (
    <section className="relative overflow-x-clip px-4 py-24 md:py-32">
      <Sticker
        name="bulb"
        width={90}
        rotate={-10}
        depth={1}
        drag
        className="top-8 left-[6%] hidden md:block"
      />
      <Sticker
        name="exclaim-blue"
        width={50}
        rotate={14}
        depth={1.2}
        className="right-[8%] bottom-12 hidden md:block"
      />
      <p
        className="mx-auto max-w-[880px] text-center heading-2 text-balance"
        data-words
      >
        <Words text={t("tagline")} />
      </p>
    </section>
  );
}
