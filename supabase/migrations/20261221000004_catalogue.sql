-- 0004 Catalogue (v1): categories, products, product images, image storage.
-- Public reads see active categories and published products only. Staff with
-- products.write manage products; catalog_meta.write manages categories;
-- records.delete (owner) hard-deletes. Every change is audited.
-- Safe to run more than once.

create extension if not exists pg_trgm with schema extensions;

do $$
begin
  if not exists (
    select 1 from pg_type
    where typname = 'publish_status' and typnamespace = 'public'::regnamespace
  ) then
    create type public.publish_status as enum ('draft', 'published', 'archived');
  end if;
end
$$;

-- Categories ---------------------------------------------------------------

create table if not exists public.categories (
  id             uuid primary key default gen_random_uuid(),
  slug           extensions.citext not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en        text not null,
  name_te        text,
  description_en text,
  description_te text,
  sort_order     int not null default 0,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- The four v1 lines of business (client brief).
insert into public.categories (slug, name_en, name_te, sort_order) values
  ('books', 'Books', 'పుస్తకాలు', 1),
  ('government-publications', 'Government publications', 'ప్రభుత్వ ప్రచురణలు', 2),
  ('stationery', 'Stationery', 'స్టేషనరీ', 3),
  ('notebooks', 'Notebooks', 'నోట్‌బుక్స్', 4)
on conflict (slug) do nothing;

-- Products -----------------------------------------------------------------

create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  slug           extensions.citext not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_en       text not null check (length(title_en) between 1 and 200),
  title_te       text,
  category_id    uuid not null references public.categories (id) on delete restrict,
  publisher      text,
  authors        text,
  isbn13         text unique check (isbn13 ~ '^97[89][0-9]{10}$'),
  class_label    text,            -- e.g. "Class 6", "Intermediate 1st year"
  description_en text,
  description_te text,
  mrp_paise      bigint check (mrp_paise >= 0),
  price_paise    bigint check (price_paise >= 0),
  status         public.publish_status not null default 'draft',
  is_featured    boolean not null default false,
  created_by     uuid references public.profiles (id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (price_paise is null or mrp_paise is null or price_paise <= mrp_paise)
);

create index if not exists products_status_cat_idx on public.products (status, category_id);
create index if not exists products_title_trgm on public.products
  using gin (title_en extensions.gin_trgm_ops);

create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  path        text not null,          -- object path in the product-images bucket
  alt_en      text,
  alt_te      text,
  width       int,
  height      int,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

-- Triggers: updated_at and audit -------------------------------------------

drop trigger if exists set_updated_at on public.categories;
create trigger set_updated_at before update on public.categories
  for each row execute function app.set_updated_at();
drop trigger if exists set_updated_at on public.products;
create trigger set_updated_at before update on public.products
  for each row execute function app.set_updated_at();

drop trigger if exists audit on public.categories;
create trigger audit after insert or update or delete on public.categories
  for each row execute function app.audit();
drop trigger if exists audit on public.products;
create trigger audit after insert or update or delete on public.products
  for each row execute function app.audit();
drop trigger if exists audit on public.product_images;
create trigger audit after insert or update or delete on public.product_images
  for each row execute function app.audit();

-- RLS ----------------------------------------------------------------------

alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;

drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories
  for select to anon, authenticated
  using (is_active or app.has_perm('products.read'));

drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories
  for all to authenticated
  using (app.has_perm('catalog_meta.write'))
  with check (app.has_perm('catalog_meta.write'));

drop policy if exists products_read on public.products;
create policy products_read on public.products
  for select to anon, authenticated
  using (status = 'published' or app.has_perm('products.read'));

drop policy if exists products_insert on public.products;
create policy products_insert on public.products
  for insert to authenticated with check (app.has_perm('products.write'));

drop policy if exists products_update on public.products;
create policy products_update on public.products
  for update to authenticated
  using (app.has_perm('products.write'))
  with check (app.has_perm('products.write'));

drop policy if exists products_delete on public.products;
create policy products_delete on public.products
  for delete to authenticated using (app.has_perm('records.delete'));

drop policy if exists product_images_read on public.product_images;
create policy product_images_read on public.product_images
  for select to anon, authenticated
  using (
    app.has_perm('products.read')
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );

drop policy if exists product_images_write on public.product_images;
create policy product_images_write on public.product_images
  for all to authenticated
  using (app.has_perm('products.write'))
  with check (app.has_perm('products.write'));

grant select on public.categories, public.products, public.product_images to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images to authenticated;

-- Storage: public product images, written by staff only --------------------
-- Skipped automatically where the storage schema does not exist (local checks).

do $$
begin
  if to_regclass('storage.buckets') is null then
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('product-images', 'product-images', true, 5242880,
          array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
  on conflict (id) do update
    set public = excluded.public,
        file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

  execute 'drop policy if exists product_images_staff_insert on storage.objects';
  execute $p$create policy product_images_staff_insert on storage.objects
    for insert to authenticated
    with check (bucket_id = 'product-images' and app.has_perm('products.write'))$p$;

  execute 'drop policy if exists product_images_staff_update on storage.objects';
  execute $p$create policy product_images_staff_update on storage.objects
    for update to authenticated
    using (bucket_id = 'product-images' and app.has_perm('products.write'))$p$;

  execute 'drop policy if exists product_images_staff_delete on storage.objects';
  execute $p$create policy product_images_staff_delete on storage.objects
    for delete to authenticated
    using (bucket_id = 'product-images' and app.has_perm('products.write'))$p$;
end
$$;
