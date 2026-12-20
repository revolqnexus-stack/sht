-- Sri Hari Traders: Phase 0 database setup (task 0.8, v1 scope).
-- Paste this whole file into Supabase Dashboard > SQL Editor > New query, then Run.
-- Generated from supabase/migrations by `pnpm db:sql`. Safe to run more than once.

-- ===== 20261220000001_extensions_enums.sql =====

-- 0001 Extensions and enums.
-- v1 scope: catalogue + admin + WhatsApp enquiries. No payments, carts,
-- orders, delivery or inventory. Each later migration adds only the
-- extensions and enums its own tables use (catalogue: publish_status,
-- pg_trgm, unaccent).
-- Safe to run more than once.

-- Case-insensitive email (and, later, slugs).
create extension if not exists citext with schema extensions;

-- Private schema for helper functions. Not exposed through the API.
create schema if not exists app;

do $$
begin
  if not exists (
    select 1 from pg_type
    where typname = 'staff_role' and typnamespace = 'public'::regnamespace
  ) then
    create type public.staff_role as enum ('owner', 'manager', 'staff');
  end if;
end
$$;

-- ===== 20261220000002_identity.sql =====

-- 0002 Identity and access (design §6.2, §6.3, §6.10).
-- Roles and permissions live in the database and are read on every request,
-- so deactivating a user or changing a role takes effect immediately.
-- Safe to run more than once.

-- updated_at trigger, used by every table with an updated_at column.
create or replace function app.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

-- Roles -------------------------------------------------------------------

create table if not exists public.roles (
  key         public.staff_role primary key,
  label       text not null,
  permissions text[] not null default '{}',
  updated_at  timestamptz not null default now()
);

drop trigger if exists set_updated_at on public.roles;
create trigger set_updated_at before update on public.roles
  for each row execute function app.set_updated_at();

-- Permission matrix (v1). Mirrored in lib/auth/permissions.ts for UI gating
-- only; this table is authoritative. Permissions for future features (leads,
-- orders) are added in the migration that creates their tables.
insert into public.roles (key, label, permissions) values
  ('owner', 'Owner', array[
    'dashboard.read', 'products.read', 'products.write', 'records.delete',
    'catalog_meta.write', 'content.write', 'settings.write',
    'users.manage', 'roles.manage', 'audit.read']),
  ('manager', 'Manager', array[
    'dashboard.read', 'products.read', 'products.write',
    'catalog_meta.write', 'content.write', 'settings.write', 'audit.read']),
  ('staff', 'Staff', array[
    'dashboard.read', 'products.read', 'products.write'])
on conflict (key) do update
  set label = excluded.label, permissions = excluded.permissions;

-- Profiles ----------------------------------------------------------------

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  phone      text,
  email      extensions.citext,
  role       public.staff_role references public.roles (key),  -- null = not staff
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role) where is_active;

drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at before update on public.profiles
  for each row execute function app.set_updated_at();

-- Helper functions (security definer, search_path pinned) -----------------

create or replace function app.current_role()
returns public.staff_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid() and p.is_active
$$;

create or replace function app.has_perm(p text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p = any (r.permissions)
     from public.roles r
     where r.key = app.current_role()),
    false)
$$;

create or replace function app.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select app.current_role() is not null
$$;

-- Policies run as the caller, so the API roles need to reach these helpers.
grant usage on schema app to anon, authenticated, service_role;
revoke all on all functions in schema app from public;
grant execute on function app.current_role(), app.has_perm(text), app.is_staff()
  to anon, authenticated, service_role;

-- New auth user → profile row (no role: staff access is granted explicitly).
create or replace function app.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app.handle_new_user();

-- Users who signed up before this migration ran.
insert into public.profiles (id, email, full_name, phone)
select u.id, u.email, u.raw_user_meta_data ->> 'full_name', u.phone
from auth.users u
on conflict (id) do nothing;

-- Users may edit their own name and phone, but never their own role or
-- active flag. Only users.manage (or the service role / SQL editor) can.
create or replace function app.guard_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.role is distinct from old.role
      or new.is_active is distinct from old.is_active
      or new.id is distinct from old.id)
     and auth.uid() is not null
     and not app.has_perm('users.manage') then
    raise exception 'Only users with users.manage can change role or status'
      using errcode = '42501';
  end if;
  return new;
end
$$;

drop trigger if exists guard_privileges on public.profiles;
create trigger guard_privileges before update on public.profiles
  for each row execute function app.guard_profile_privileges();

-- RLS ---------------------------------------------------------------------

alter table public.roles    enable row level security;
alter table public.profiles enable row level security;

drop policy if exists roles_select on public.roles;
create policy roles_select on public.roles
  for select to authenticated using (app.is_staff());

drop policy if exists roles_write on public.roles;
create policy roles_write on public.roles
  for update to authenticated
  using (app.has_perm('roles.manage'))
  with check (app.has_perm('roles.manage'));

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or app.has_perm('users.manage'));

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or app.has_perm('users.manage'))
  with check (id = auth.uid() or app.has_perm('users.manage'));
-- No insert policy: rows come from the auth trigger. No delete policy:
-- deleting the auth user cascades.

-- ===== 20261220000003_system.sql =====

-- 0003 Audit log (design §6.8, R26.3).
-- Records every admin create, edit and delete. Rate limits, notifications and
-- analytics tables are added only when a feature needs them (for example a
-- public enquiry form).
-- Safe to run more than once.

create table if not exists public.audit_logs (
  id             bigint generated always as identity primary key,
  table_name     text not null,
  record_id      text,
  action         text not null check (action in ('insert','update','delete')),
  old_data       jsonb,
  new_data       jsonb,
  changed_fields text[],
  actor_id       uuid,
  actor_role     public.staff_role,
  created_at     timestamptz not null default now()
);

create index if not exists audit_logs_table_idx on public.audit_logs (table_name, created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

-- Generic audit trigger. Attach to every admin-managed table. Writes without
-- a signed-in user (SQL editor, service role) show as "System".
create or replace function app.audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_j   jsonb := case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end;
  new_j   jsonb := case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end;
  changed text[];
begin
  if tg_op = 'UPDATE' then
    select coalesce(array_agg(k order by k), '{}')
      into changed
    from jsonb_object_keys(new_j) k
    where k not in ('updated_at','search_tsv')
      and (old_j -> k) is distinct from (new_j -> k);

    -- Nothing but timestamps changed: skip.
    if cardinality(changed) = 0 then
      return new;
    end if;
  end if;

  insert into public.audit_logs
    (table_name, record_id, action, old_data, new_data, changed_fields, actor_id, actor_role)
  values (
    tg_table_name,
    coalesce(new_j ->> 'id', old_j ->> 'id', new_j ->> 'key', old_j ->> 'key'),
    lower(tg_op),
    old_j,
    new_j,
    changed,
    auth.uid(),
    app.current_role()
  );

  return coalesce(new, old);
end
$$;

-- Append-only, even for the service role.
create or replace function app.prevent_audit_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs is append-only' using errcode = '42501';
end
$$;

drop trigger if exists append_only on public.audit_logs;
create trigger append_only before update or delete on public.audit_logs
  for each row execute function app.prevent_audit_change();

revoke update, delete, truncate on public.audit_logs from anon, authenticated, service_role;

drop trigger if exists audit on public.roles;
create trigger audit after insert or update or delete on public.roles
  for each row execute function app.audit();

drop trigger if exists audit on public.profiles;
create trigger audit after insert or update or delete on public.profiles
  for each row execute function app.audit();

alter table public.audit_logs enable row level security;

drop policy if exists audit_select on public.audit_logs;
create policy audit_select on public.audit_logs
  for select to authenticated using (app.has_perm('audit.read'));
-- No insert/update/delete policies: rows come only from app.audit().
