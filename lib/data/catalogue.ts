import { cacheLife, cacheTag } from "next/cache";

import { productImageUrl } from "../supabase/config";
import { publicClient } from "../supabase/public";

/** Cache tag for everything the public catalogue reads. Admin saves expire it. */
export const CATALOGUE_TAG = "catalogue";

export type Category = {
  id: string;
  slug: string;
  name_en: string;
  name_te: string | null;
  description_en: string | null;
  description_te: string | null;
};

export type Product = {
  id: string;
  slug: string;
  title_en: string;
  title_te: string | null;
  publisher: string | null;
  authors: string | null;
  isbn13: string | null;
  class_label: string | null;
  description_en: string | null;
  description_te: string | null;
  mrp_paise: number | null;
  price_paise: number | null;
  is_featured: boolean;
  category: Pick<Category, "slug" | "name_en" | "name_te"> | null;
  images: {
    url: string;
    alt_en: string | null;
    alt_te: string | null;
    width: number | null;
    height: number | null;
  }[];
};

/** The four v1 categories (seeded by migration 0004), used until the database answers. */
export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "books",
    slug: "books",
    name_en: "Books",
    name_te: "పుస్తకాలు",
    description_en: null,
    description_te: null,
  },
  {
    id: "government-publications",
    slug: "government-publications",
    name_en: "Government publications",
    name_te: "ప్రభుత్వ ప్రచురణలు",
    description_en: null,
    description_te: null,
  },
  {
    id: "stationery",
    slug: "stationery",
    name_en: "Stationery",
    name_te: "స్టేషనరీ",
    description_en: null,
    description_te: null,
  },
  {
    id: "notebooks",
    slug: "notebooks",
    name_en: "Notebooks",
    name_te: "నోట్‌బుక్స్",
    description_en: null,
    description_te: null,
  },
];

const PRODUCT_SELECT =
  "id, slug, title_en, title_te, publisher, authors, isbn13, class_label, description_en, description_te, mrp_paise, price_paise, is_featured, category:categories(slug, name_en, name_te), images:product_images(path, alt_en, alt_te, width, height, sort_order)";

type Row = Omit<Product, "images" | "category"> & {
  category: Product["category"] | Product["category"][];
  images:
    | {
        path: string;
        alt_en: string | null;
        alt_te: string | null;
        width: number | null;
        height: number | null;
        sort_order: number;
      }[]
    | null;
};

function toProduct(r: Row): Product {
  const category = Array.isArray(r.category)
    ? (r.category[0] ?? null)
    : r.category;
  return {
    ...r,
    category,
    images: [...(r.images ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((i) => ({
        url: productImageUrl(i.path),
        alt_en: i.alt_en,
        alt_te: i.alt_te,
        width: i.width,
        height: i.height,
      })),
  };
}

/** Active categories, in shop order. Empty when Supabase is not configured. */
export async function listCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return FALLBACK_CATEGORIES;
  const { data, error } = await db
    .from("categories")
    .select("id, slug, name_en, name_te, description_en, description_te")
    .eq("is_active", true)
    .order("sort_order");
  if (error) {
    console.error("listCategories", error.message);
    return FALLBACK_CATEGORIES;
  }
  return data?.length ? data : FALLBACK_CATEGORIES;
}

/** Published products, newest first, optionally in one category. */
export async function listProducts(
  opts: { category?: string; limit?: number } = {},
): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return [];
  let q = db
    .from("products")
    .select(
      opts.category
        ? PRODUCT_SELECT.replace(
            "category:categories(",
            "category:categories!inner(",
          )
        : PRODUCT_SELECT,
    )
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(opts.limit ?? 200);
  if (opts.category) q = q.eq("category.slug", opts.category);
  const { data, error } = await q;
  if (error) {
    console.error("listProducts", error.message);
    return [];
  }
  return ((data ?? []) as unknown as Row[]).map(toProduct);
}

/** One published product by slug, or null. */
export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("getProduct", error.message);
    return null;
  }
  return data ? toProduct(data as unknown as Row) : null;
}
