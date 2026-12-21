// Applies supabase/migrations to an in-memory Postgres (PGlite) twice, then
// checks RLS, triggers and helper functions. Supabase's auth schema and API
// roles are stubbed. Run: pnpm db:verify
//
// This is a fast local check. The pgTAP suite in supabase/tests runs against
// the real Supabase stack in CI.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";

const dir = join(import.meta.dirname, "..", "supabase", "migrations");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

const db = new PGlite({ extensions: { citext, pg_trgm } });

await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema extensions;
  create schema auth;
  create table auth.users (
    id uuid primary key, email text, phone text, raw_user_meta_data jsonb
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public
    grant all on tables to anon, authenticated, service_role;
  set search_path = public, extensions;
`);

for (const pass of [1, 2]) {
  for (const file of files) {
    try {
      await db.exec(readFileSync(join(dir, file), "utf8"));
    } catch (error) {
      console.error(`✗ pass ${pass}: ${file}\n  ${error.message}`);
      process.exit(1);
    }
  }
  console.log(`✓ migrations applied (pass ${pass}, ${files.length} files)`);
}

let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`✗ ${name}\n  ${error.message}`);
  } finally {
    await db.exec(
      "reset role; select set_config('request.jwt.claim.sub', '', false);",
    );
  }
}
const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const as = async (role, uid) => {
  await db.exec(`set role ${role}`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
    uid ?? "",
  ]);
};
const expectError = async (fn, code) => {
  try {
    await fn();
  } catch (error) {
    if (!code || error.code === code) return;
    throw new Error(`expected ${code}, got ${error.code}: ${error.message}`);
  }
  throw new Error("expected an error");
};
function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const OWNER = "00000000-0000-0000-0000-000000000001";
const STAFF = "00000000-0000-0000-0000-000000000002";

await check("every public table has RLS enabled", async () => {
  const { n } = await one(`
    select count(*)::int n from pg_class c join pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`);
  assert(n === 0, `${n} table(s) without RLS`);
});

await check("roles seeded with the permission matrix", async () => {
  const r = await one(
    "select array_length(permissions, 1) n from roles where key = 'owner'",
  );
  assert(r.n === 10, `owner has ${r.n} permissions`);
});

await check("new auth user gets a profile with no role", async () => {
  await db.query(
    `insert into auth.users (id, email, raw_user_meta_data) values
     ($1, 'owner@example.test', '{"full_name":"Owner"}'),
     ($2, 'staff@example.test', '{}')`,
    [OWNER, STAFF],
  );
  const p = await one("select role, full_name from profiles where id = $1", [
    OWNER,
  ]);
  assert(p.role === null && p.full_name === "Owner", JSON.stringify(p));
});

await check(
  "SQL editor (no auth.uid) can grant roles, and it is audited",
  async () => {
    await db.query("update profiles set role = 'owner' where id = $1", [OWNER]);
    await db.query("update profiles set role = 'staff' where id = $1", [STAFF]);
    const a = await one(
      `select changed_fields, actor_id from audit_logs
     where table_name = 'profiles' and record_id = $1 and action = 'update'`,
      [OWNER],
    );
    assert(
      a.changed_fields.join() === "role" && a.actor_id === null,
      JSON.stringify(a),
    );
  },
);

await check("has_perm follows the role", async () => {
  await as("authenticated", OWNER);
  assert(
    (await one("select app.has_perm('users.manage') v")).v === true,
    "owner",
  );
  await as("authenticated", STAFF);
  assert(
    (await one("select app.has_perm('users.manage') v")).v === false,
    "staff",
  );
  assert(
    (await one("select app.has_perm('products.write') v")).v === true,
    "staff can edit products",
  );
  assert(
    (await one("select app.has_perm('records.delete') v")).v === false,
    "staff cannot hard delete",
  );
});

await check("staff cannot promote themselves", async () => {
  await as("authenticated", STAFF);
  await expectError(
    () => db.query("update profiles set role = 'owner' where id = $1", [STAFF]),
    "42501",
  );
});

await check("staff can edit their own name, but not see others", async () => {
  await as("authenticated", STAFF);
  await db.query("update profiles set full_name = 'Ravi' where id = $1", [
    STAFF,
  ]);
  const { n } = await one("select count(*)::int n from profiles");
  assert(n === 1, `staff sees ${n} profiles`);
});

await check("owner sees every profile", async () => {
  await as("authenticated", OWNER);
  const { n } = await one("select count(*)::int n from profiles");
  assert(n === 2, `owner sees ${n} profiles`);
});

await check("deactivated owner loses permissions immediately", async () => {
  await db.query("update profiles set is_active = false where id = $1", [
    OWNER,
  ]);
  await as("authenticated", OWNER);
  const v = (await one("select app.has_perm('users.manage') v")).v;
  await as("postgres");
  await db.query("update profiles set is_active = true where id = $1", [OWNER]);
  assert(v === false, "still has permission");
});

await check("anon reads nothing from protected tables", async () => {
  await as("anon");
  for (const t of [
    "profiles",
    "roles",
    "audit_logs",
    "products",
    "product_images",
  ]) {
    const { n } = await one(`select count(*)::int n from ${t}`);
    assert(n === 0, `anon sees ${n} rows in ${t}`);
  }
});

await check("audit_logs is append-only, even for the table owner", async () => {
  await expectError(
    () => db.query("update audit_logs set action = 'delete'"),
    "42501",
  );
  await expectError(() => db.query("delete from audit_logs"), "42501");
});

await check("staff without audit.read cannot read the audit log", async () => {
  await as("authenticated", STAFF);
  const { n } = await one("select count(*)::int n from audit_logs");
  assert(n === 0, `staff sees ${n} audit rows`);
});

await check(
  "only v1 types exist (no payment, order or delivery enums)",
  async () => {
    const { types } = await one(`
    select string_agg(typname, ',' order by typname) types from pg_type
    where typnamespace = 'public'::regnamespace and typtype = 'e'`);
    assert(types === "publish_status,staff_role", types);
  },
);

await check("users who signed up earlier get a profile on rerun", async () => {
  await db.exec("alter table auth.users disable trigger all");
  await db.query(
    "insert into auth.users (id, email) values ($1, 'late@example.test')",
    ["00000000-0000-0000-0000-000000000003"],
  );
  await db.exec("alter table auth.users enable trigger all");
  await db.exec(readFileSync(join(dir, files[1]), "utf8"));
  const { n } = await one("select count(*)::int n from profiles");
  assert(n === 3, `${n} profiles`);
});

await check("four v1 categories are seeded and public", async () => {
  await as("anon");
  const { n } = await one("select count(*)::int n from categories");
  assert(n === 4, `${n} categories`);
});

const CAT = async () =>
  (await one("select id from categories where slug = 'books'")).id;

await check(
  "staff can create a draft product; anon cannot see it",
  async () => {
    const cat = await CAT();
    await as("authenticated", STAFF);
    await db.query(
      "insert into products (slug, title_en, category_id, isbn13, mrp_paise, price_paise) values ('class-6-english', 'Class 6 English', $1, '9780198526636', 25000, 22000)",
      [cat],
    );
    await as("anon");
    const { n } = await one("select count(*)::int n from products");
    assert(n === 0, `anon sees ${n}`);
  },
);

await check(
  "published products are public, and edits are audited",
  async () => {
    await as("authenticated", STAFF);
    await db.query(
      "update products set status = 'published' where slug = 'class-6-english'",
    );
    await as("anon");
    const { n } = await one("select count(*)::int n from products");
    assert(n === 1, `anon sees ${n}`);
    await as("postgres");
    const a = await one(
      "select changed_fields, actor_id from audit_logs where table_name = 'products' and action = 'update'",
    );
    assert(
      a.changed_fields.join() === "status" && a.actor_id === STAFF,
      JSON.stringify(a),
    );
  },
);

await check(
  "anon cannot write products; staff cannot hard delete",
  async () => {
    await as("anon");
    await expectError(
      () => db.query("update products set title_en = 'x'"),
      undefined,
    ).catch(async () => {
      const { n } = await one(
        "select count(*)::int n from products where title_en = 'x'",
      );
      assert(n === 0, "anon updated a product");
    });
    await as("authenticated", STAFF);
    await db.query("delete from products where slug = 'class-6-english'");
    await as("postgres");
    const { n } = await one("select count(*)::int n from products");
    assert(n === 1, "staff deleted a product");
  },
);

await check("owner can hard delete; price checks hold", async () => {
  const cat = await CAT();
  await as("authenticated", OWNER);
  await expectError(
    () =>
      db.query(
        "insert into products (slug, title_en, category_id, mrp_paise, price_paise) values ('bad', 'Bad', $1, 100, 200)",
        [cat],
      ),
    "23514",
  );
  await db.query("delete from products where slug = 'class-6-english'");
  const { n } = await one("select count(*)::int n from products");
  assert(n === 0, "owner could not delete");
});

await db.close();
if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll SQL checks passed.");
