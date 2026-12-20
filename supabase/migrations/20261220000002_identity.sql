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

-- Permission matrix (design §6.3). Mirrored in lib/auth/permissions.ts for UI
-- gating only; this table is authoritative.
insert into public.roles (key, label, permissions) values
  ('owner', 'Owner', array[
    'dashboard.read','products.read','products.write','costs.read','prices.bulk',
    'catalog_meta.write','leads.read','leads.write','content.write','settings.write',
    'notebook_options.write','users.manage','roles.manage','audit.read','records.delete',
    'kits.write','schools.write','orders.read','orders.write','ledger.read','ledger.write',
    'reports.read']),
  ('manager', 'Manager', array[
    'dashboard.read','products.read','products.write','costs.read',
    'catalog_meta.write','leads.read','leads.write','content.write','settings.write',
    'notebook_options.write','audit.read',
    'kits.write','schools.write','orders.read','orders.write','ledger.read','ledger.write',
    'reports.read']),
  ('staff', 'Staff', array[
    'dashboard.read','products.read','products.write','leads.read','leads.write',
    'kits.write','schools.write','orders.read','orders.write']),
  -- Delivery: order access is narrowed to assigned orders by Phase 3 policies.
  ('delivery', 'Delivery', array['dashboard.read','orders.read','orders.write'])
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
