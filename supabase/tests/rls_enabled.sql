-- pgTAP: every public table has RLS, and audit_logs is append-only (R5, R26.3).
-- Runs with `supabase test db` in CI (task 0.12).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

select is(
  (select count(*)::int
   from pg_class c
   join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0,
  'every public table has row level security enabled'
);

insert into public.audit_logs (table_name, record_id, action)
values ('test', '1', 'insert');

select throws_ok(
  $$ update public.audit_logs set action = 'delete' where table_name = 'test' $$,
  '42501',
  'audit_logs is append-only',
  'audit_logs rejects updates'
);

select throws_ok(
  $$ delete from public.audit_logs where table_name = 'test' $$,
  '42501',
  'audit_logs is append-only',
  'audit_logs rejects deletes'
);

select * from finish();
rollback;
