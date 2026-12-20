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
