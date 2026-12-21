import { getLocale, getTranslations } from "next-intl/server";

import { PageHero, PageSection, Steps } from "@/components/site/page-parts";
import { ProductGrid } from "@/components/site/product-grid";
import { Label, Print } from "@/components/site/ui";
import { listProducts } from "@/lib/data/catalogue";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import type { PhotoName } from "@/lib/images";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("shop.meta");
  return pageMetadata({
    path: "/shop",
    title: t("title"),
    description: t("description"),
  });
}

const CATEGORIES: {
  key: string;
  slug: string;
  photo: PhotoName;
  rotate: number;
}[] = [
  { key: "books", slug: "books", photo: "spines", rotate: -1.5 },
  {
    key: "gov",
    slug: "government-publications",
    photo: "classroom",
    rotate: 1.2,
  },
  { key: "stationery", slug: "stationery", photo: "stationery", rotate: 1 },
  { key: "notebooks", slug: "notebooks", photo: "spiral", rotate: -1.2 },
];

/**
 * Shop (A4): the v1 catalogue as four publication showcases. Each opens
 * WhatsApp with the category prefilled. Product listings from the database
 * replace the note once the catalogue migration and admin land.
 */
export default async function ShopPage() {
  const t = await getTranslations("shop");
  const c = await getTranslations("pageCommon");
  const a = await getTranslations("annot");
  const locale = (await getLocale()) as AppLocale;
  const products = await listProducts({ limit: 24 });
  const cat = await getTranslations("catalogue");

  return (
    <>
      <PageHero
        number="04"
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub")}
        photo="shelfRow"
        caption={t("caption")}
        sticker={{
          name: "magnifier",
          width: 110,
          rotate: -18,
          className: "-bottom-10 -left-8",
        }}
        label={t("label")}
      />

      <section aria-label={t("eyebrow")} className="pb-28">
        <div className="shell">
          <div className="rule" />
          <ul className="mt-16 grid gap-x-12 gap-y-20 md:grid-cols-2">
            {CATEGORIES.map(({ key, slug, photo, rotate }, i) => {
              const name = t(`categories.${key}`);
              return (
                <li
                  key={key}
                  data-reveal
                  className={i % 2 === 1 ? "md:translate-y-20" : undefined}
                >
                  <Link
                    href={`/shop/category/${slug}`}
                    className="showcase group grid gap-8 sm:grid-cols-[1fr_1.1fr] sm:items-end"
                  >
                    <div
                      className={`relative w-[80%] sm:w-auto ${i % 2 ? "ml-auto sm:ml-0" : ""}`}
                    >
                      <Print
                        photo={photo}
                        locale={locale}
                        sizes="(min-width: 768px) 22vw, 45vw"
                        rotate={rotate}
                        number={`${a("cat")} ${String(i + 1).padStart(3, "0")}`}
                      />
                      <Label rotate={-4} className="absolute -top-3 -right-3">
                        {t(`categories.${key}Tag`)}
                      </Label>
                    </div>
                    <div>
                      <p className="annot text-oxblood">
                        § {String(i + 1).padStart(2, "0")}
                      </p>
                      <h2 className="mt-3 heading-2 text-forest">{name}</h2>
                      <p className="mt-4 body-6 text-muted">
                        {t(`categories.${key}Body`)}
                      </p>
                      <span className="link-rule mt-4 button-md text-forest">
                        {t("browse")}
                        <span className="arrow" aria-hidden="true">
                          →
                        </span>
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          {products.length > 0 ? (
            <div className="mt-32">
              <h2 className="heading-2 text-forest">{cat("latest")}</h2>
              <div className="mt-10">
                <ProductGrid products={products} />
              </div>
            </div>
          ) : (
            <p className="mt-32 annot text-muted">{t("soon")}</p>
          )}
        </div>
      </section>

      <PageSection
        id="shop-how"
        number="04.1"
        title={c("howTitle")}
        tone="card"
      >
        <Steps
          steps={[1, 2, 3].map((n) => ({
            title: t(`steps.s${n}`),
            body: t(`steps.s${n}Body`),
          }))}
        />
      </PageSection>
    </>
  );
}
