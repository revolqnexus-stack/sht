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
