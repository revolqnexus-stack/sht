/**
 * Permission matrix, mirrored from supabase/migrations/…_identity.sql for UI
 * gating only. The database is authoritative; a unit test keeps them equal.
 */
export type Role = "owner" | "manager" | "staff";

export const PERMISSIONS: Record<Role, readonly string[]> = {
  owner: [
    "dashboard.read",
    "products.read",
    "products.write",
    "records.delete",
    "catalog_meta.write",
    "content.write",
    "settings.write",
    "users.manage",
    "roles.manage",
    "audit.read",
  ],
  manager: [
    "dashboard.read",
    "products.read",
    "products.write",
    "catalog_meta.write",
    "content.write",
    "settings.write",
    "audit.read",
  ],
  staff: ["dashboard.read", "products.read", "products.write"],
};
