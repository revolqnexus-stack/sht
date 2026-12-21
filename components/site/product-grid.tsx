import { getLocale, getTranslations } from "next-intl/server";

import type { Product } from "@/lib/data/catalogue";
import type { AppLocale } from "@/lib/i18n/routing";

import { ProductCard } from "./product-card";

export async function ProductGrid({ products }: { products: Product[] }) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("catalogue");
  const a = await getTranslations("annot");

  return (
    <ul
      className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4"
      data-stagger
    >
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard
            product={p}
            locale={locale}
            index={i}
            labels={{ noImage: t("noImage"), cat: a("cat") }}
          />
        </li>
      ))}
    </ul>
  );
}

/** Skeleton shaped like the grid, for Suspense fallbacks. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul
      className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-sm bg-ivory-2" />
          <div className="mt-5 h-5 w-3/4 rounded bg-ivory-2" />
          <div className="mt-2 h-3 w-1/2 rounded bg-ivory-2" />
        </li>
      ))}
    </ul>
  );
}
