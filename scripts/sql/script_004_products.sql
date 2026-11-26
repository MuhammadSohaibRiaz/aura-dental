-- =============================================================================
-- script_004_products.sql
-- Number:       004
-- Title:        Products, variants, images, bulk price tiers
-- Purpose:      Core catalogue tables. Prices are numeric(10,2) in MYR; a null
--               price means "Request quote". Child rows (variants, images,
--               tiers) are readable only when their product is published.
--               anon: SELECT published rows. Admins: full access.
-- Depends on:   003
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.bulk_price_tiers, public.product_images,
--     public.product_variants, public.products cascade;
--   drop type if exists public.stock_status;
--   delete from public._schema_scripts where number = 4;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 3) then
    raise exception 'script_004 requires script_003 to be applied first';
  end if;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'stock_status' and typnamespace = 'public'::regnamespace) then
    create type public.stock_status as enum ('in_stock', 'low', 'preorder', 'out');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku               text not null unique check (length(btrim(sku)) between 1 and 64),
  name              text not null check (length(btrim(name)) between 2 and 160),
  short_name        text,
  -- Figure number / pattern, e.g. "Fig. 18", "Coupland No. 2". Used as MPN.
  pattern           text,
  category_id       uuid not null references public.categories (id) on delete restrict,
  subcategory_id    uuid references public.categories (id) on delete set null,
  brand_mark        text not null default 'Aura9',
  price             numeric(10, 2) check (price is null or price >= 0),
  compare_at_price  numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  currency          text not null default 'MYR' check (currency = 'MYR'),
  stock             public.stock_status not null default 'in_stock',
  -- Only fill when confirmed by the owner (no invented steel grades).
  material          text,
  finish            text,
  size              text,
  short_description text,
  -- Unique copy, 120-300 words.
  description       text,
  uses              text[] not null default '{}',
  features          text[] not null default '{}',
  care_instructions text,
  faqs              jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  related_slugs     text[] not null default '{}',
  synonyms          text[] not null default '{}',
  meta_title        text check (meta_title is null or length(meta_title) <= 70),
  meta_description  text check (meta_description is null or length(meta_description) <= 170),
  is_featured       boolean not null default false,
  is_deal           boolean not null default false,
  is_published      boolean not null default false,
  sort_order        int not null default 0,
  -- Where the data came from, e.g. "catalogue.pdf p.4" (import traceability).
  source_ref        text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (compare_at_price is null or price is null or compare_at_price > price)
);

create index if not exists products_category_idx on public.products (category_id, sort_order) where is_published;
create index if not exists products_subcategory_idx on public.products (subcategory_id) where subcategory_id is not null;
create index if not exists products_featured_idx on public.products (is_featured) where is_published and is_featured;
create index if not exists products_deal_idx on public.products (is_deal) where is_published;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_variants (e.g. lengths 15 / 18 / 20 cm, Coupland No. 1 / 2 / 3)
-- ---------------------------------------------------------------------------
create table if not exists public.product_variants (
  id               uuid primary key default gen_random_uuid(),
  product_id       uuid not null references public.products (id) on delete cascade,
  label            text not null check (length(btrim(label)) between 1 and 80),
  sku              text not null unique check (length(btrim(sku)) between 1 and 64),
  price            numeric(10, 2) check (price is null or price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  stock            public.stock_status not null default 'in_stock',
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (product_id, label)
);

create index if not exists product_variants_product_idx on public.product_variants (product_id, sort_order);

drop trigger if exists product_variants_set_updated_at on public.product_variants;
create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_images (Storage bucket product-images: products/<slug>/<file>.webp)
-- ---------------------------------------------------------------------------
create table if not exists public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  storage_path text not null unique check (storage_path ~ '^products/[a-z0-9-]+/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$'),
  alt          text not null check (length(btrim(alt)) between 3 and 200),
  width        int check (width is null or width > 0),
  height       int check (height is null or height > 0),
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- bulk_price_tiers (clinic pricing: price per unit from min_qty upward)
-- ---------------------------------------------------------------------------
create table if not exists public.bulk_price_tiers (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete cascade,
  min_qty    int not null check (min_qty >= 2),
  price      numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now(),
  unique nulls not distinct (product_id, variant_id, min_qty)
);

create index if not exists bulk_price_tiers_product_idx on public.bulk_price_tiers (product_id, min_qty);

-- ---------------------------------------------------------------------------
-- RLS + grants
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.bulk_price_tiers enable row level security;

revoke all on table public.products, public.product_variants, public.product_images, public.bulk_price_tiers
  from public, anon, authenticated;
grant select on table public.products, public.product_variants, public.product_images, public.bulk_price_tiers
  to anon;
grant select, insert, update, delete
  on table public.products, public.product_variants, public.product_images, public.bulk_price_tiers
  to authenticated; -- RLS: admins only for writes
grant all on table public.products, public.product_variants, public.product_images, public.bulk_price_tiers
  to service_role;

-- products
drop policy if exists "products: public read published" on public.products;
create policy "products: public read published"
  on public.products for select
  to anon, authenticated
  using (is_published or (select public.is_admin()));

drop policy if exists "products: admins write" on public.products;
create policy "products: admins write"
  on public.products for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- children: visible when the parent product is visible to the caller
drop policy if exists "product_variants: read with product" on public.product_variants;
create policy "product_variants: read with product"
  on public.product_variants for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

drop policy if exists "product_variants: admins write" on public.product_variants;
create policy "product_variants: admins write"
  on public.product_variants for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "product_images: read with product" on public.product_images;
create policy "product_images: read with product"
  on public.product_images for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

drop policy if exists "product_images: admins write" on public.product_images;
create policy "product_images: admins write"
  on public.product_images for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "bulk_price_tiers: read with product" on public.bulk_price_tiers;
create policy "bulk_price_tiers: read with product"
  on public.bulk_price_tiers for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

drop policy if exists "bulk_price_tiers: admins write" on public.bulk_price_tiers;
create policy "bulk_price_tiers: admins write"
  on public.bulk_price_tiers for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Verification
-- ---------------------------------------------------------------------------
select ops.assert_rls(array['products', 'product_variants', 'product_images', 'bulk_price_tiers']);
select ops.assert_grant(t, 'anon', array['SELECT'])
  from unnest(array['products', 'product_variants', 'product_images', 'bulk_price_tiers']) t;
select ops.assert_no_grant(t, 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'])
  from unnest(array['products', 'product_variants', 'product_images', 'bulk_price_tiers']) t;
select ops.assert_grant(t, 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE'])
  from unnest(array['products', 'product_variants', 'product_images', 'bulk_price_tiers']) t;

insert into public._schema_scripts (number, name)
values (4, 'script_004_products')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('products', 'product_variants', 'product_images', 'bulk_price_tiers')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;
