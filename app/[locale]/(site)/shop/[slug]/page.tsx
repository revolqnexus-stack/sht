import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { shopWhatsApp } from "@/components/site/sections/home/shared";
import { WhatsAppButton } from "@/components/site/ui";
import { getProduct, listProducts } from "@/lib/data/catalogue";
import { langProps, localized } from "@/lib/i18n/localized";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatINR } from "@/lib/money";
import { pageMetadata } from "@/lib/seo/metadata";

import type { Metadata } from "next";

/**
 * Prerender every published product. Cache Components needs at least one
 * param, so an empty catalogue yields a placeholder that renders not-found.
 */
export async function generateStaticParams() {
  const products = await listProducts({ limit: 1000 });
  return products.length
    ? products.map((p) => ({ slug: p.slug }))
    : [{ slug: "catalogue" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { robots: { index: false } };
  const locale = (await getLocale()) as AppLocale;
  const title = localized(product, "title", locale).value;
  const description =
    localized(product, "description", locale).value || undefined;
  const meta = await pageMetadata({
    path: `/shop/${slug}`,
    title,
    description,
  });
  const img = product.images[0];
  return img
    ? { ...meta, openGraph: { ...meta.openGraph, images: [{ url: img.url }] } }
    : meta;
}

/** Product page: cover, details, price, and WhatsApp ordering (no cart in v1). */
export default function ProductPage({
  params,
}: PageProps<"/[locale]/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="shell min-h-[80svh] pt-36" />}>
      <ProductView params={params} />
    </Suspense>
  );
}

async function ProductView({
  params,
}: {
  params: PageProps<"/[locale]/shop/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("catalogue");
  const shop = await getTranslations("shop");
  const title = localized(product, "title", locale);
  const description = localized(product, "description", locale);
  const category = product.category
    ? localized(product.category, "name", locale)
    : null;
  const [cover, ...rest] = product.images;

  const details = [
    [t("publisher"), product.publisher],
    [t("authors"), product.authors],
    [t("class"), product.class_label],
    [t("isbn"), product.isbn13],
  ].filter((d): d is [string, string] => Boolean(d[1]));

  const message = `${t("orderMessage")} ${title.value}${product.isbn13 ? ` (ISBN ${product.isbn13})` : ""}`;

  return (
    <article className="pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="shell">
        <nav
          aria-label={t("breadcrumb")}
          className="flex flex-wrap items-center gap-2 annot text-muted"
        >
          <Link href="/shop" className="hover:text-forest">
            {shop("eyebrow")}
          </Link>
          {category && product.category && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/shop/category/${product.category.slug}`}
                className="hover:text-forest"
                {...langProps(category, locale)}
              >
                {category.value}
              </Link>
            </>
          )}
        </nav>

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <figure
              className="print"
              style={{ "--r": "-1deg" } as React.CSSProperties}
            >
              <div
                className="print-img relative"
                style={{ aspectRatio: "4 / 5" }}
              >
                {cover ? (
                  <Image
                    src={cover.url}
                    alt={
                      (locale === "te" ? cover.alt_te : cover.alt_en) ??
                      title.value
                    }
                    fill
                    preload
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className="object-cover"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center font-serif text-xl text-muted">
                    {t("noImage")}
                  </span>
                )}
              </div>
            </figure>
            {rest.length > 0 && (
              <ul className="mt-6 grid grid-cols-4 gap-3">
                {rest.map((img) => (
                  <li
                    key={img.url}
                    className="relative aspect-square overflow-hidden rounded-sm bg-ivory-2"
                  >
                    <Image
                      src={img.url}
                      alt={(locale === "te" ? img.alt_te : img.alt_en) ?? ""}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7">
            <h1 className="heading-1 text-forest" {...langProps(title, locale)}>
              {title.value}
            </h1>
            {product.price_paise !== null && (
              <p className="mt-6 flex items-baseline gap-3">
                <span className="font-serif text-4xl text-charcoal">
                  {formatINR(product.price_paise, locale)}
                </span>
                {product.mrp_paise !== null &&
                  product.mrp_paise > product.price_paise && (
                    <span className="text-lg text-muted line-through">
                      {t("mrp")} {formatINR(product.mrp_paise, locale)}
                    </span>
                  )}
              </p>
            )}
            <p className="mt-3 annot text-muted">{t("priceNote")}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <WhatsAppButton href={shopWhatsApp(message)}>
                {t("order")}
              </WhatsAppButton>
            </div>

            {details.length > 0 && (
              <dl className="mt-10 border-t border-charcoal/15">
                {details.map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[9rem_1fr] gap-4 border-b border-charcoal/15 py-3"
                  >
                    <dt className="pt-1 annot text-muted">{k}</dt>
                    <dd className="body-3 text-charcoal">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {description.value && (
              <p
                className="mt-10 max-w-[620px] body-1 whitespace-pre-line text-charcoal"
                {...langProps(description, locale)}
              >
                {description.value}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
