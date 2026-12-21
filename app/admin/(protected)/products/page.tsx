import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { formatINR } from "@/lib/money";
import { productImageUrl } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Products" };

type Row = {
  id: string;
  title_en: string;
  status: "draft" | "published" | "archived";
  price_paise: number | null;
  updated_at: string;
  category: { name_en: string } | { name_en: string }[] | null;
  images: { path: string; sort_order: number }[] | null;
};

export default function ProductsPage({
  searchParams,
}: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <ProductsView searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsView({
  searchParams,
}: {
  searchParams: PageProps<"/admin/products">["searchParams"];
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const db = await serverClient();

  let query = db
    .from("products")
    .select(
      "id, title_en, status, price_paise, updated_at, category:categories(name_en), images:product_images(path, sort_order)",
    )
    .order("updated_at", { ascending: false })
    .limit(200);
  if (q)
    query = query.or(
      `title_en.ilike.%${q.replace(/[%,()]/g, " ")}%,isbn13.eq.${q.replace(/\D/g, "") || "0"}`,
    );
  if (["draft", "published", "archived"].includes(status))
    query = query.eq("status", status);
  const { data, error } = await query;
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-forest">Products</h1>
          {sp.deleted && (
            <p className="mt-2 text-sm text-forest">Product deleted.</p>
          )}
        </div>
        <Link href="/admin/products/new" className="abtn abtn-primary">
          Add a product
        </Link>
      </div>

      <form className="mt-6 flex flex-wrap gap-3" role="search">
        <label htmlFor="q" className="sr-only">
          Search
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Search by title or ISBN"
          className="field max-w-sm"
        />
        <label htmlFor="status" className="sr-only">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className="field w-auto"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <button type="submit" className="abtn abtn-ghost">
          Filter
        </button>
      </form>

      {error && (
        <p className="mt-6 text-sm text-oxblood">
          Could not load products: {error.message}
        </p>
      )}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-charcoal/10 text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {rows.map((p) => {
              const cover = [...(p.images ?? [])].sort(
                (a, b) => a.sort_order - b.sort_order,
              )[0];
              const cat = Array.isArray(p.category)
                ? p.category[0]
                : p.category;
              return (
                <tr key={p.id} className="hover:bg-ivory-2/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="flex items-center gap-3 hover:underline"
                    >
                      <span className="relative block size-11 shrink-0 overflow-hidden rounded-md bg-ivory-2">
                        {cover && (
                          <Image
                            src={productImageUrl(cover.path)}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        )}
                      </span>
                      <span className="font-medium">{p.title_en}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {cat?.name_en ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {p.price_paise !== null ? formatINR(p.price_paise) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`pill pill-${p.status}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(p.updated_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "Asia/Kolkata",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && !error && (
          <div className="p-10 text-center">
            <p className="font-medium">
              {q || status
                ? "No products match that search."
                : "No products yet."}
            </p>
            <p className="mt-1 text-sm text-muted">
              {q || status
                ? "Try a different title or ISBN."
                : "Add the first product to start the catalogue."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
