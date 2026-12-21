import { getTranslations } from "next-intl/server";

import { shopWhatsApp } from "./shared";
import { Sticker } from "../../sticker";
import { RunningHead, WhatsAppButton } from "../../ui";

/** How ordering works: WhatsApp → confirm → pay and collect at the shop. */
export async function HowToOrder({ number }: { number: string }) {
  const t = await getTranslations("home.order");
  const wa = await getTranslations("whatsapp");
  const a = await getTranslations("annot");
  const steps = [
    { n: 1, icon: "phone-hands" as const },
    { n: 2, icon: "envelope" as const },
    { n: 3, icon: "books" as const },
  ];

  return (
    <section aria-labelledby="order-title" className="py-16 md:py-24">
      <div className="shell">
        <RunningHead number={number} title={t("kicker")} aside={t("aside")} />
        <div
          className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end"
          data-reveal
        >
          <h2 id="order-title" className="heading-1 text-forest lg:col-span-7">
            {t("title")}
          </h2>
          <div className="lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            <WhatsAppButton href={shopWhatsApp(wa("general"))}>
              {t("s1")}
            </WhatsAppButton>
          </div>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-3" data-stagger>
          {steps.map(({ n, icon }) => (
            <li
              key={n}
              className="step-card group relative overflow-hidden rounded-2xl border border-charcoal/10 bg-[#fbf8f1] p-6 pr-28 md:p-8 md:pr-8 md:pb-32"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-6xl leading-none text-oxblood">
                  {n}
                </span>
                <span className="annot text-muted">
                  {a("step")} {String(n).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-6 heading-4 text-forest">{t(`s${n}`)}</h3>
              <p className="mt-3 max-w-[300px] body-6 text-muted">
                {t(`s${n}Body`)}
              </p>
              <Sticker
                name={icon}
                width={130}
                rotate={n % 2 ? -6 : 6}
                className="right-3 bottom-3 !w-24 transition-transform duration-700 group-hover:-translate-y-2 md:right-4 md:-bottom-3 md:!w-[130px]"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
