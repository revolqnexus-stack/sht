import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PERMISSIONS, type Role } from "@/lib/auth/permissions";

// Property 12: the TS mirror equals the permissions seeded in SQL.
const sql = readFileSync(
  join(process.cwd(), "supabase/migrations/20261220000002_identity.sql"),
  "utf8",
);

function seeded(role: Role): string[] {
  const m = new RegExp(`\\('${role}', '[^']+', array\\[([^\\]]+)\\]`).exec(sql);
  return (m?.[1] ?? "").match(/'([^']+)'/g)?.map((s) => s.slice(1, -1)) ?? [];
}

describe("permission matrix", () => {
  it.each(["owner", "manager", "staff"] as const)(
    "%s matches the SQL seed",
    (role) => {
      expect([...PERMISSIONS[role]].sort()).toEqual(seeded(role).sort());
    },
  );
});
