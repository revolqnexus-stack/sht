"use client";

import { useActionState, useState } from "react";

import type { ProductFormState } from "@/app/admin/(protected)/products/actions";
import { slugify } from "@/lib/slug";

export type ProductValues = {
  title_en: string;
  title_te: string;
  slug: string;
  category_id: string;
  publisher: string;
  authors: string;
  isbn: string;
  class_label: string;
  mrp: string;
  price: string;
  description_en: string;
  description_te: string;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
};

/**
 * Product editor. English and Telugu fields sit side by side (A2); Telugu
 * is optional and falls back to English on the site. Server validation
 * errors appear under each field.
 */
export function ProductForm({
  action,
  values,
  categories,
  isNew,
}: {
  action: (prev: ProductFormState, form: FormData) => Promise<ProductFormState>;
  values: ProductValues;
  categories: { id: string; name_en: string }[];
  isNew: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const e = state.errors ?? {};

  const err = (k: string) =>
    e[k] ? (
      <p id={`${k}-err`} className="mt-1.5 text-sm text-oxblood">
        {e[k]}
      </p>
    ) : null;
  const a = (k: string) => ({
    "aria-invalid": Boolean(e[k]),
    "aria-describedby": e[k] ? `${k}-err` : undefined,
  });

  return (
    <form action={formAction} className="grid gap-6">
      {state.message && (
        <p
          role="alert"
          className="card border-oxblood/30 p-4 text-sm text-oxblood"
        >
          {state.message}
        </p>
      )}

      <section className="card grid gap-5 p-5 md:grid-cols-2 md:p-6">
        <div>
          <label htmlFor="title_en" className="label">
            Title (English) *
          </label>
          <input
            id="title_en"
            name="title_en"
            required
            maxLength={200}
            defaultValue={values.title_en}
            onChange={(ev) => !slugTouched && setSlug(slugify(ev.target.value))}
            className="field"
            {...a("title_en")}
          />
          {err("title_en")}
        </div>
        <div>
          <label htmlFor="title_te" className="label">
            Title (Telugu)
          </label>
          <input
            id="title_te"
            name="title_te"
            lang="te"
            defaultValue={values.title_te}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="slug" className="label">
            Web address
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">/shop/</span>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(ev.target.value);
              }}
              className="field"
              {...a("slug")}
            />
          </div>
          {err("slug")}
        </div>
        <div>
          <label htmlFor="category_id" className="label">
            Category *
          </label>
          <select
            id="category_id"
            name="category_id"
            required
            defaultValue={values.category_id}
            className="field"
            {...a("category_id")}
          >
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_en}
              </option>
            ))}
          </select>
          {err("category_id")}
        </div>
      </section>

      <section className="card grid gap-5 p-5 md:grid-cols-2 md:p-6">
        <div>
          <label htmlFor="publisher" className="label">
            Publisher
          </label>
          <input
            id="publisher"
            name="publisher"
            defaultValue={values.publisher}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="authors" className="label">
            Author(s)
          </label>
          <input
            id="authors"
            name="authors"
            defaultValue={values.authors}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="isbn" className="label">
            ISBN (10 or 13 digits)
          </label>
          <input
            id="isbn"
            name="isbn"
            inputMode="numeric"
            defaultValue={values.isbn}
            className="field"
            {...a("isbn")}
          />
          {err("isbn")}
        </div>
        <div>
          <label htmlFor="class_label" className="label">
            Class
          </label>
          <input
            id="class_label"
            name="class_label"
            placeholder="e.g. Class 6"
            defaultValue={values.class_label}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="mrp" className="label">
            MRP (₹)
          </label>
          <input
            id="mrp"
            name="mrp"
            inputMode="decimal"
            placeholder="250"
            defaultValue={values.mrp}
            className="field"
            {...a("mrp")}
          />
          {err("mrp")}
        </div>
        <div>
          <label htmlFor="price" className="label">
            Selling price (₹)
          </label>
          <input
            id="price"
            name="price"
            inputMode="decimal"
            placeholder="225"
            defaultValue={values.price}
            className="field"
            {...a("price")}
          />
          {err("price")}
        </div>
      </section>

      <section className="card grid gap-5 p-5 md:grid-cols-2 md:p-6">
        <div>
          <label htmlFor="description_en" className="label">
            Description (English)
          </label>
          <textarea
            id="description_en"
            name="description_en"
            rows={5}
            defaultValue={values.description_en}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="description_te" className="label">
            Description (Telugu)
          </label>
          <textarea
            id="description_te"
            name="description_te"
            rows={5}
            lang="te"
            defaultValue={values.description_te}
            className="field"
          />
        </div>
      </section>

      <section className="card flex flex-wrap items-end gap-6 p-5 md:p-6">
        <div>
          <label htmlFor="status" className="label">
            Visibility
          </label>
          <select
            id="status"
            name="status"
            defaultValue={values.status}
            className="field w-auto"
          >
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (on the site)</option>
            <option value="archived">Archived (hidden)</option>
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={values.is_featured}
            className="size-4 accent-[var(--forest)]"
          />
          Feature at the top of the shop
        </label>
        <button
          type="submit"
          disabled={pending}
          className="abtn abtn-primary ml-auto"
        >
          {pending ? "Saving…" : isNew ? "Create product" : "Save changes"}
        </button>
      </section>
    </form>
  );
}
