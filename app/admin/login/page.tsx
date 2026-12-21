import { LoginForm } from "./login-form";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in" };

/**
 * Staff sign in (R20, email + password; A14). Accounts are created by the
 * owner in Supabase and given a role in public.profiles.
 */
export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="card w-full max-w-sm p-8">
        <p className="annot text-oxblood">Sri Hari Traders</p>
        <h1 className="mt-3 font-serif text-3xl text-forest">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted">For shop staff only.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
