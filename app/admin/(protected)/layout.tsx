import Link from "next/link";
import { Suspense } from "react";

import { getStaff, requireStaff } from "@/lib/auth/guard";

import { signOut } from "../login/actions";

/**
 * Protected admin shell. The guard reads the session (request data), so it
 * renders inside Suspense as Cache Components requires.
 */
export default function ProtectedLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <Suspense fallback={<aside className="hidden bg-forest lg:block" />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireStaff("dashboard.read");
  return <>{children}</>;
}

async function Sidebar() {
  const staff = await getStaff();
  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/products/new", label: "Add product" },
  ];

  return (
    <aside className="flex flex-col gap-6 bg-forest px-5 py-6 text-ivory lg:sticky lg:top-0 lg:h-dvh">
      <div>
        <p className="annot text-brass-light">Admin</p>
        <p className="mt-1 font-serif text-xl">Sri Hari Traders</p>
      </div>
      <nav aria-label="Admin">
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="flex min-h-10 items-center rounded-lg px-3 text-sm text-ivory/85 transition-colors hover:bg-ivory/10 hover:text-ivory"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-10 items-center rounded-lg px-3 text-sm text-ivory/85 transition-colors hover:bg-ivory/10 hover:text-ivory"
            >
              View site ↗
            </a>
          </li>
        </ul>
      </nav>
      {staff && (
        <div className="mt-auto border-t border-ivory/15 pt-4 text-sm">
          <p className="truncate text-ivory">{staff.name ?? staff.email}</p>
          <p className="mt-1 annot text-mist">{staff.role}</p>
          <form action={signOut} className="mt-3">
            <button
              type="submit"
              className="text-sm text-mist underline-offset-4 hover:text-ivory hover:underline"
            >
              Sign out
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
