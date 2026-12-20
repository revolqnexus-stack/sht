-- Sri Hari Traders: Phase 0 database setup (tasks 0.8).
-- Paste this whole file into Supabase Dashboard > SQL Editor > New query, then Run.
-- Generated from supabase/migrations by `pnpm db:sql`. Safe to run more than once.

-- ===== 20261220000001_extensions_enums.sql =====

-- 0001 Extensions and enums (design §6, §6.1).
-- Safe to run more than once.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm  with schema extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists citext   with schema extensions;

-- Private schema for helper functions. Not exposed through the API.
create schema if not exists app;

do $$
declare
  t record;
begin
  for t in
    select * from (values
      ('staff_role',           array['owner','manager','staff','delivery']),
      ('publish_status',       array['draft','published','archived']),
      ('content_language',     array['en','te','hi','bilingual','other']),
      ('lead_source',          array['school_form','notebook_configurator','callback','missing_school','kit_enquiry']),
      ('lead_status',          array['new','contacted','quoted','negotiating','won','lost']),
      ('booklist_status',      array['draft','verified','live']),
      ('order_status',         array['placed','confirmed','packed','out_for_delivery','delivered','cancelled']),
      ('order_channel',        array['online','shop','whatsapp','portal','admin']),
      ('fulfilment_type',      array['delivery','pickup']),
      ('payment_status',       array['pending','captured','failed','refunded']),
      ('payment_method',       array['razorpay','cash','upi','cheque','bank_transfer']),
      ('stock_reason',         array['opening','purchase','sale','return','adjustment','damage','edition_change']),
      ('notebook_option_kind', array['size','pages','ruling','cover','binding']),
      ('notification_status',  array['queued','sent','failed'])
    ) as v(name, labels)
  loop
    if not exists (
      select 1 from pg_type
      where typname = t.name and typnamespace = 'public'::regnamespace
    ) then
      execute format(
        'create type public.%I as enum (%s)',
        t.name,
        (select string_agg(quote_literal(l), ',') from unnest(t.labels) l)
      );
    end if;
  end loop;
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

-- ===== 20261220000003_system.sql =====

-- 0003 System tables (design §6.8, §6.10, R26.3).
-- Safe to run more than once.

-- Audit log (append-only) -------------------------------------------------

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

-- Generic audit trigger. Attach to every admin-managed table. Service-role
-- writes have no auth.uid() and show as "System / website".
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

-- Audit the identity tables from 0002.
drop trigger if exists audit on public.roles;
create trigger audit after insert or update or delete on public.roles
  for each row execute function app.audit();

drop trigger if exists audit on public.profiles;
create trigger audit after insert or update or delete on public.profiles
  for each row execute function app.audit();

-- Rate limits -------------------------------------------------------------

create table if not exists public.rate_limits (
  key          text not null,
  window_start timestamptz not null,
  count        int not null default 0,
  primary key (key, window_start)
);

-- Atomic hit on a bucket aligned to the window. True while under the limit.
-- Old buckets are cleaned up opportunistically (about 1 call in 100).
create or replace function app.rate_limit_hit(p_key text, p_max int, p_window interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  bucket timestamptz := date_bin(p_window, now(), timestamptz '2000-01-01 00:00:00+00');
  hits   int;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, bucket, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into hits;

  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return hits <= p_max;
end
$$;

revoke all on function app.rate_limit_hit(text, int, interval) from public, anon, authenticated;
grant execute on function app.rate_limit_hit(text, int, interval) to service_role;

-- Notifications -----------------------------------------------------------

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  channel    text not null check (channel in ('email','whatsapp_api')),
  event      text not null,
  recipient  text not null,
  payload    jsonb,
  status     public.notification_status not null default 'queued',
  attempts   int not null default 0,
  last_error text,
  ref_type   text,
  ref_id     uuid,
  created_at timestamptz not null default now(),
  sent_at    timestamptz
);

create index if not exists notifications_status_idx on public.notifications (status, created_at);

create table if not exists public.notification_templates (
  id         uuid primary key default gen_random_uuid(),
  event      text not null,
  channel    text not null check (channel in ('email','whatsapp_api')),
  locale     text not null check (locale in ('en','te')),
  subject    text,
  body       text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id),
  unique (event, channel, locale)
);

drop trigger if exists set_updated_at on public.notification_templates;
create trigger set_updated_at before update on public.notification_templates
  for each row execute function app.set_updated_at();

drop trigger if exists audit on public.notification_templates;
create trigger audit after insert or update or delete on public.notification_templates
  for each row execute function app.audit();

-- Analytics (cookieless: no IP, no user agent) ----------------------------

create table if not exists public.analytics_events (
  id         bigint generated always as identity primary key,
  name       text not null,
  path       text,
  locale     text,
  props      jsonb,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_name_idx on public.analytics_events (name, created_at desc);

-- RLS ---------------------------------------------------------------------

alter table public.audit_logs             enable row level security;
alter table public.rate_limits            enable row level security;
alter table public.notifications          enable row level security;
alter table public.notification_templates enable row level security;
alter table public.analytics_events       enable row level security;

drop policy if exists audit_select on public.audit_logs;
create policy audit_select on public.audit_logs
  for select to authenticated using (app.has_perm('audit.read'));
-- No insert/update/delete policies: rows come only from app.audit().

-- rate_limits: no policies; only app.rate_limit_hit (service role) touches it.

drop policy if exists notifications_all on public.notifications;
create policy notifications_all on public.notifications
  for all to authenticated
  using (app.has_perm('settings.write'))
  with check (app.has_perm('settings.write'));

drop policy if exists notification_templates_all on public.notification_templates;
create policy notification_templates_all on public.notification_templates
  for all to authenticated
  using (app.has_perm('settings.write'))
  with check (app.has_perm('settings.write'));

drop policy if exists analytics_select on public.analytics_events;
create policy analytics_select on public.analytics_events
  for select to authenticated using (app.has_perm('dashboard.read'));
-- Inserts come from the /api/events route with the service role.
