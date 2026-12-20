import { getTranslations } from "next-intl/server";

import { Faq } from "../../page-parts";
import { RunningHead } from "../../ui";

/** Home FAQ: facts from the brief and the v1 scope decision only. */
export async function HomeFaq({ number }: { number: string }) {
  const t = await getTranslations("home.faq");

  return (
    <section aria-labelledby="home-faq-title" className="py-16 md:py-24">
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12" data-reveal>
          <h2
            id="home-faq-title"
            className="heading-1 text-forest lg:col-span-4"
          >
            {t("title")}
          </h2>
          <div className="lg:col-span-8">
            <Faq
              items={[1, 2, 3, 4, 5].map((n) => ({
                q: t(`q${n}`),
                a: t(`a${n}`),
              }))}
              bare
            />
          </div>
        </div>
      </div>
    </section>
  );
}
