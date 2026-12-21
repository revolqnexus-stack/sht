import Image from "next/image";

import type { Product } from "@/lib/data/catalogue";
import { langProps, localized } from "@/lib/i18n/localized";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { formatINR } from "@/lib/money";

/** Publication showcase: mounted cover, title, publisher and class, price. */
export function ProductCard({
  product,
  locale,
  index,
  labels,
}: {
  product: Product;
  locale: AppLocale;
  index: number;
  labels: { noImage: string; cat: string };
}) {
  const title = localized(product, "title", locale);
  const img = product.images[0];
  const meta = [product.publisher, product.class_label]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link href={`/shop/${product.slug}`} className="showcase group block">
      <figure
        className="print"
        style={{ "--r": `${index % 2 ? 1 : -1}deg` } as React.CSSProperties}
      >
        <div className="print-img relative" style={{ aspectRatio: "4 / 5" }}>
          {img ? (
            <Image
              src={img.url}
              alt={(locale === "te" ? img.alt_te : img.alt_en) ?? title.value}
              fill
              sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
              className="object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center p-4 text-center font-serif text-lg text-muted">
              {labels.noImage}
            </span>
          )}
        </div>
        <figcaption className="annot">
          <span>
            {product.category
              ? localized(product.category, "name", locale).value
              : ""}
          </span>
          <span>
            {labels.cat} {String(index + 1).padStart(3, "0")}
          </span>
        </figcaption>
      </figure>
      <h3
        className="mt-5 heading-4 text-forest transition-colors duration-300 group-hover:text-oxblood"
        {...langProps(title, locale)}
      >
        {title.value}
      </h3>
      {meta && <p className="mt-2 annot text-muted">{meta}</p>}
      {product.price_paise !== null && (
        <p className="mt-2 flex items-baseline gap-2">
          <span className="title-1 text-charcoal">
            {formatINR(product.price_paise, locale)}
          </span>
          {product.mrp_paise !== null &&
            product.mrp_paise > product.price_paise && (
              <span className="text-sm text-muted line-through">
                {formatINR(product.mrp_paise, locale)}
              </span>
            )}
        </p>
      )}
    </Link>
  );
}
