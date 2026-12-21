"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { serverClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string; email?: string };

export async function signIn(
  _prev: LoginState,
  form: FormData,
): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  const email = String(form.get("email") ?? "");
  if (!parsed.success)
    return { error: "Enter your email and password.", email };

  const db = await serverClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error)
    return {
      error: "That email and password did not match an account.",
      email,
    };
  redirect("/admin");
}

export async function signOut() {
  const db = await serverClient();
  await db.auth.signOut();
  redirect("/admin/login");
}
