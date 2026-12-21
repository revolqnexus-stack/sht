import Link from "next/link";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/product-form";
import { requireStaff } from "@/lib/auth/guard";
import { serverClient } from "@/lib/supabase/server";

import { saveProduct } from "../actions";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  await requireStaff("products.write");
  const db = await serverClient();
  const { data: categories } = await db
    .from("categories")
    .select("id, name_en")
    .order("sort_order");

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/products"
        className="text-sm text-muted hover:underline"
      >
        ← Products
      </Link>
      <h1 className="mt-3 font-serif text-3xl text-forest">Add a product</h1>
      <p className="mt-2 text-sm text-muted">
        Save it first, then add images on the next screen.
      </p>
      <div className="mt-8">
        <ProductForm
          isNew
          action={saveProduct.bind(null, null)}
          categories={categories ?? []}
          values={{
            title_en: "",
            title_te: "",
            slug: "",
            category_id: "",
            publisher: "",
            authors: "",
            isbn: "",
            class_label: "",
            mrp: "",
            price: "",
            description_en: "",
            description_te: "",
            status: "draft",
            is_featured: false,
          }}
        />
      </div>
    </div>
  );
}
