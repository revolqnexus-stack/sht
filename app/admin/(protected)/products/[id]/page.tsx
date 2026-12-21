import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ImageManager } from "@/components/admin/image-manager";
import { ProductForm } from "@/components/admin/product-form";
import { requireStaff } from "@/lib/auth/guard";
import { productImageUrl } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

import {
  deleteImage,
  deleteProduct,
  makeCover,
  saveProduct,
  uploadImages,
} from "../actions";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit product" };

const rupees = (paise: number | null) =>
  paise === null
    ? ""
    : paise % 100 === 0
      ? String(paise / 100)
      : (paise / 100).toFixed(2);

export default function EditProductPage({
  params,
  searchParams,
}: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EditProduct params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditProduct({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/products/[id]">["params"];
  searchParams: PageProps<"/admin/products/[id]">["searchParams"];
}) {
  const staff = await requireStaff("products.write");
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const db = await serverClient();
  const [{ data: p }, { data: categories }, { data: images }] =
    await Promise.all([
      db.from("products").select("*").eq("id", id).maybeSingle(),
      db.from("categories").select("id, name_en").order("sort_order"),
      db
        .from("product_images")
        .select("id, path")
        .eq("product_id", id)
        .order("sort_order"),
    ]);
  if (!p) notFound();

  const canDelete = staff.permissions.includes("records.delete");

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/products"
        className="text-sm text-muted hover:underline"
      >
        ← Products
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-forest">{p.title_en}</h1>
        {p.status === "published" && (
          <a
            href={`/shop/${p.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="abtn abtn-ghost"
          >
            View on site ↗
          </a>
        )}
      </div>
      {sp.saved && (
        <p role="status" className="mt-3 text-sm text-forest">
          Saved. The site updates within a few seconds.
        </p>
      )}

      <div className="mt-8 grid gap-6">
        <ImageManager
          images={(images ?? []).map((i) => ({
            id: i.id,
            url: productImageUrl(i.path),
          }))}
          upload={uploadImages.bind(null, id)}
          remove={deleteImage}
          cover={makeCover.bind(null, id)}
        />

        <ProductForm
          isNew={false}
          action={saveProduct.bind(null, id)}
          categories={categories ?? []}
          values={{
            title_en: p.title_en ?? "",
            title_te: p.title_te ?? "",
            slug: p.slug ?? "",
            category_id: p.category_id ?? "",
            publisher: p.publisher ?? "",
            authors: p.authors ?? "",
            isbn: p.isbn13 ?? "",
            class_label: p.class_label ?? "",
            mrp: rupees(p.mrp_paise),
            price: rupees(p.price_paise),
            description_en: p.description_en ?? "",
            description_te: p.description_te ?? "",
            status: p.status,
            is_featured: Boolean(p.is_featured),
          }}
        />

        {canDelete && (
          <section className="card flex flex-wrap items-center justify-between gap-4 border-oxblood/20 p-5 md:p-6">
            <div>
              <h2 className="text-sm font-medium text-oxblood">
                Delete product
              </h2>
              <p className="mt-1 text-sm text-muted">
                Removes the product and its images for good. To hide it instead,
                set it to Archived.
              </p>
            </div>
            <form action={deleteProduct.bind(null, id)}>
              <button type="submit" className="abtn abtn-danger">
                Delete permanently
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
