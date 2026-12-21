import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { serverClient } from "../supabase/server";

import type { Role } from "./permissions";

export type Staff = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  permissions: string[];
};

/**
 * The signed-in staff member, read from the database on every request
 * (`getUser()` verifies the token with Supabase). Null when signed out, not
 * staff, or deactivated, so access changes apply immediately.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;

  const { data: profile } = await db
    .from("profiles")
    .select("full_name, email, role, is_active")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.role || !profile.is_active) return null;

  const { data: role } = await db
    .from("roles")
    .select("permissions")
    .eq("key", profile.role)
    .maybeSingle();

  return {
    id: user.id,
    email: profile.email ?? user.email ?? "",
    name: profile.full_name,
    role: profile.role as Role,
    permissions: role?.permissions ?? [],
  };
});

/** Redirects to login unless signed in as active staff with `perm`. */
export async function requireStaff(perm?: string): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (perm && !staff.permissions.includes(perm)) redirect("/admin?denied=1");
  return staff;
}

/** For server actions: throws instead of redirecting. */
export async function assertPerm(perm: string): Promise<Staff> {
  const staff = await getStaff();
  if (!staff || !staff.permissions.includes(perm)) {
    throw new Error("You do not have permission to do that.");
  }
  return staff;
}
