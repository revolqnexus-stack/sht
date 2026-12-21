"use server";

import { randomUUID } from "node:crypto";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { assertPerm } from "@/lib/auth/guard";
import { CATALOGUE_TAG } from "@/lib/data/catalogue";
import { toIsbn13 } from "@/lib/isbn";
import { parseINR } from "@/lib/money";
import { slugify, isValidSlug } from "@/lib/slug";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

export type ProductFormState = {
  errors?: Partial<Record<string, string>>;
  message?: string;
};

const optional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));

const schema = z.object({
  title_en: z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(200, "Keep the title under 200 characters."),
  title_te: optional,
  slug: optional,
  category_id: z.uuid("Choose a category."),
  publisher: optional,
  authors: optional,
  isbn: optional,
  class_label: optional,
  mrp: optional,
  price: optional,
  description_en: optional,
  description_te: optional,
  status: z.enum(["draft", "published", "archived"]),
  is_featured: z.boolean(),
});

/** Create or update a product. Uses the signed-in user's session (A13). */
export async function saveProduct(
  id: string | null,
  _prev: ProductFormState,
  form: FormData,
): Promise<ProductFormState> {
  const staff = await assertPerm("products.write");

  const raw = Object.fromEntries(
    [
      "title_en",
      "title_te",
      "slug",
      "category_id",
      "publisher",
      "authors",
      "isbn",
      "class_label",
      "mrp",
      "price",
      "description_en",
      "description_te",
      "status",
    ].map((k) => [k, String(form.get(k) ?? "")]),
  );
  const parsed = schema.safeParse({
    ...raw,
    is_featured: form.get("is_featured") === "on",
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues)
      errors[String(issue.path[0])] ??= issue.message;
    return { errors };
  }
  const v = parsed.data;
  const errors: Record<string, string> = {};

  const slug = v.slug ? slugify(v.slug) : slugify(v.title_en);
  if (!slug || !isValidSlug(slug))
    errors.slug = "Use letters, numbers and hyphens (English).";

  let isbn13: string | null = null;
  if (v.isbn) {
    isbn13 = toIsbn13(v.isbn);
    if (!isbn13) errors.isbn = "That ISBN is not valid. Check the digits.";
  }

  const mrp = v.mrp ? parseINR(v.mrp) : null;
  const price = v.price ? parseINR(v.price) : null;
  if (v.mrp && mrp === null) errors.mrp = "Enter an amount like 250 or 249.50.";
  if (v.price && price === null)
    errors.price = "Enter an amount like 250 or 249.50.";
  if (mrp !== null && price !== null && price > mrp)
    errors.price = "The selling price cannot be above the MRP.";

  if (Object.keys(errors).length) return { errors };

  const row = {
    slug,
    title_en: v.title_en,
    title_te: v.title_te,
    category_id: v.category_id,
    publisher: v.publisher,
    authors: v.authors,
    isbn13,
    class_label: v.class_label,
    description_en: v.description_en,
    description_te: v.description_te,
    mrp_paise: mrp,
    price_paise: price,
    status: v.status,
    is_featured: v.is_featured,
  };

  const db = await serverClient();
  const result = id
    ? await db.from("products").update(row).eq("id", id).select("id").single()
    : await db
        .from("products")
        .insert({ ...row, created_by: staff.id })
        .select("id")
        .single();

  if (result.error) {
    if (result.error.code === "23505") {
      return result.error.message.includes("isbn")
        ? { errors: { isbn: "Another product already uses this ISBN." } }
        : {
            errors: {
              slug: "Another product already uses this web address. Change the slug.",
            },
          };
    }
    return { message: `Could not save: ${result.error.message}` };
  }

  updateTag(CATALOGUE_TAG);
  redirect(`/admin/products/${result.data.id}?saved=1`);
}

/** Hard delete (owner only, records.delete). Removes the images too. */
export async function deleteProduct(id: string) {
  await assertPerm("records.delete");
  const db = await serverClient();
  const { data: images } = await db
    .from("product_images")
    .select("path")
    .eq("product_id", id);
  if (images?.length)
    await db.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove(images.map((i) => i.path));
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) throw new Error(`Could not delete: ${error.message}`);
  updateTag(CATALOGUE_TAG);
  redirect("/admin/products?deleted=1");
}

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

export type UploadState = { error?: string; ok?: number };

/** Upload one or more images (JPEG, PNG, WebP, AVIF, up to 5 MB each). */
export async function uploadImages(
  productId: string,
  _prev: UploadState,
  form: FormData,
): Promise<UploadState> {
  await assertPerm("products.write");
  const files = form
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Choose at least one image." };
  for (const f of files) {
    if (!TYPES[f.type])
      return { error: `${f.name}: use JPEG, PNG, WebP or AVIF.` };
    if (f.size > MAX_BYTES) return { error: `${f.name} is over 5 MB.` };
  }

  const db = await serverClient();
  const { data: product } = await db
    .from("products")
    .select("title_en")
    .eq("id", productId)
    .single();
  const { count } = await db
    .from("product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  let order = count ?? 0;
  for (const file of files) {
    const path = `${productId}/${randomUUID()}.${TYPES[file.type]}`;
    const up = await db.storage.from(PRODUCT_IMAGES_BUCKET).upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (up.error)
      return { error: `Upload failed for ${file.name}: ${up.error.message}` };
    const ins = await db.from("product_images").insert({
      product_id: productId,
      path,
      alt_en: product?.title_en ?? null,
      sort_order: order++,
    });
    if (ins.error)
      return {
        error: `Saved the file but not the record: ${ins.error.message}`,
      };
  }

  updateTag(CATALOGUE_TAG);
  return { ok: files.length };
}

export async function deleteImage(imageId: string) {
  await assertPerm("products.write");
  const db = await serverClient();
  const { data } = await db
    .from("product_images")
    .select("path")
    .eq("id", imageId)
    .single();
  if (data) await db.storage.from(PRODUCT_IMAGES_BUCKET).remove([data.path]);
  await db.from("product_images").delete().eq("id", imageId);
  updateTag(CATALOGUE_TAG);
}

/** Make an image the cover (first in order). */
export async function makeCover(productId: string, imageId: string) {
  await assertPerm("products.write");
  const db = await serverClient();
  const { data } = await db
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .order("sort_order");
  const ids = [
    imageId,
    ...(data ?? []).map((r) => r.id).filter((x) => x !== imageId),
  ];
  await Promise.all(
    ids.map((id, i) =>
      db.from("product_images").update({ sort_order: i }).eq("id", id),
    ),
  );
  updateTag(CATALOGUE_TAG);
}
