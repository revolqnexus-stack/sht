import Link from "next/link";
import { Suspense } from "react";

import { getStaff } from "@/lib/auth/guard";
import { serverClient } from "@/lib/supabase/server";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default function Dashboard({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <DashboardView searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardView({
  searchParams,
}: {
  searchParams: PageProps<"/admin">["searchParams"];
}) {
  const sp = await searchParams;
  const staff = await getStaff();
  const db = await serverClient();

  const count = async (status?: string) => {
    let q = db.from("products").select("id", { count: "exact", head: true });
    if (status) q = q.eq("status", status);
    return (await q).count ?? 0;
  };
  const [total, published, draft] = await Promise.all([
    count(),
    count("published"),
    count("draft"),
  ]);
  const { data: recent } = await db
    .from("products")
    .select("id, title_en, status, updated_at")
    .order("updated_at", { ascending: false })
    .limit(6);

  return (
    <div className="max-w-5xl">
      {sp.denied && (
        <p
          role="alert"
          className="card mb-6 border-oxblood/30 p-4 text-sm text-oxblood"
        >
          Your role does not allow that action.
        </p>
      )}
      <h1 className="font-serif text-3xl text-forest">
        Hello{staff?.name ? `, ${staff.name}` : ""}
      </h1>
      <p className="mt-2 text-sm text-muted">
        Manage the products shown in the online catalogue.
      </p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["All products", total],
          ["Published", published],
          ["Drafts", draft],
        ].map(([k, v]) => (
          <div key={k} className="card p-5">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-2 font-serif text-4xl text-forest">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/products/new" className="abtn abtn-primary">
          Add a product
        </Link>
        <Link href="/admin/products" className="abtn abtn-ghost">
          All products
        </Link>
      </div>

      <section className="card mt-8 p-5">
        <h2 className="text-sm font-medium">Recently edited</h2>
        {recent && recent.length > 0 ? (
          <ul className="mt-3 divide-y divide-charcoal/10">
            {recent.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <Link
                  href={`/admin/products/${p.id}`}
                  className="truncate text-sm hover:underline"
                >
                  {p.title_en}
                </Link>
                <span className={`pill pill-${p.status}`}>{p.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted">
            No products yet. Add the first one to start the catalogue.
          </p>
        )}
      </section>
    </div>
  );
}
