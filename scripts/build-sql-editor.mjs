// Concatenates supabase/migrations into one file for the Supabase SQL editor.
// Run after changing a migration: pnpm db:sql
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const dir = join(root, "supabase", "migrations");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

const header = `-- Sri Hari Traders: Phase 0 database setup (task 0.8, v1 scope).
-- Paste this whole file into Supabase Dashboard > SQL Editor > New query, then Run.
-- Generated from supabase/migrations by \`pnpm db:sql\`. Safe to run more than once.

`;
const body = files
  .map((f) => `-- ===== ${f} =====\n\n${readFileSync(join(dir, f), "utf8")}`)
  .join("\n");

writeFileSync(
  join(root, "supabase", "sql-editor", "phase-0.sql"),
  header + body,
);
console.log(
  `wrote supabase/sql-editor/phase-0.sql from ${files.length} migrations`,
);
