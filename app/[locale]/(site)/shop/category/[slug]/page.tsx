import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/site/product-grid";
import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { listCategories, listProducts } from "@/lib/data/catalogue";
import { langProps, localized } from "@/lib/i18n/localized";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

/** Prerender every active category (the four v1 lines as a fallback). */
export async function generateStaticParams() {
  const categories = await listCategories();
  const slugs = categories.length
    ? categories.map((c) => c.slug)
    : ["books", "government-publications", "stationery", "notebooks"];
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shop/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await listCategories()).find((c) => c.slug === slug);
  if (!category) return { robots: { index: false } };
  const locale = (await getLocale()) as AppLocale;
  return pageMetadata({
    path: `/shop/category/${slug}`,
    title: localized(category, "name", locale).value,
  });
}

export default function CategoryPage({
  params,
}: PageProps<"/[locale]/shop/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="shell pt-36 pb-16">
          <ProductGridSkeleton />
        </div>
      }
    >
      <CategoryView params={params} />
    </Suspense>
  );
}

async function CategoryView({
  params,
}: {
  params: PageProps<"/[locale]/shop/category/[slug]">["params"];
}) {
  const { slug } = await params;
  const categories = await listCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("catalogue");
  const shop = await getTranslations("shop");
  const products = await listProducts({ category: slug });
  const name = localized(category, "name", locale);

  return (
    <section className="pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="shell">
        <p className="annot text-muted">
          <Link href="/shop" className="hover:text-forest">
            {shop("eyebrow")}
          </Link>
        </p>
        <h1 className="mt-6 display text-forest" {...langProps(name, locale)}>
          {name.value}
        </h1>

        <ul className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/shop/category/${c.slug}`}
                aria-current={c.slug === slug ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border border-charcoal/20 px-4 text-sm transition-colors duration-300 hover:border-forest aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-ivory"
              >
                {localized(c, "name", locale).value}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12">
          {products.length > 0 ? (
            <ProductGrid products={products} />
          ) : (
            <div className="rounded-2xl border border-dashed border-charcoal/25 p-10">
              <p className="heading-3 text-forest">{t("empty")}</p>
              <p className="mt-3 max-w-[520px] body-3 text-muted">
                {t("emptyBody")}
              </p>
              <div className="mt-6">
                <WhatsAppButton
                  href={shopWhatsApp(shop("ask", { category: name.value }))}
                >
                  {shop("enquire")}
                </WhatsAppButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
