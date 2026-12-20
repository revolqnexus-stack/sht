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
