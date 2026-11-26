-- =============================================================================
-- script_005_kits.sql
-- Number:       005
-- Title:        Sets & kits
-- Purpose:      Curated kits (e.g. "Basic Extraction Kit") made of products
--               with quantities and a bundle price. Kits have their own slug,
--               copy and images and are carted like products.
--               anon: SELECT published kits. Admins: full access.
-- Depends on:   004
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.kit_images, public.kit_items, public.kits cascade;
--   delete from public._schema_scripts where number = 5;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 4) then
    raise exception 'script_005 requires script_004 to be applied first';
  end if;
end;
$$;

create table if not exists public.kits (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku               text not null unique check (length(btrim(sku)) between 1 and 64),
  name              text not null check (length(btrim(name)) between 2 and 160),
  short_description text,
  description       text,
  -- Bundle price; null = "Request quote".
  price             numeric(10, 2) check (price is null or price >= 0),
  compare_at_price  numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  currency          text not null default 'MYR' check (currency = 'MYR'),
  stock             public.stock_status not null default 'in_stock',
  category_id       uuid references public.categories (id) on delete set null,
  faqs              jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  meta_title        text check (meta_title is null or length(meta_title) <= 70),
  meta_description  text check (meta_description is null or length(meta_description) <= 170),
  is_featured       boolean not null default false,
  is_published      boolean not null default false,
  sort_order        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (compare_at_price is null or price is null or compare_at_price > price)
);

drop trigger if exists kits_set_updated_at on public.kits;
create trigger kits_set_updated_at
  before update on public.kits
  for each row execute function public.set_updated_at();

create table if not exists public.kit_items (
  id         uuid primary key default gen_random_uuid(),
  kit_id     uuid not null references public.kits (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  variant_id uuid references public.product_variants (id) on delete restrict,
  qty        int not null default 1 check (qty between 1 and 999),
  sort_order int not null default 0,
  unique nulls not distinct (kit_id, product_id, variant_id)
);

create index if not exists kit_items_kit_idx on public.kit_items (kit_id, sort_order);
create index if not exists kit_items_product_idx on public.kit_items (product_id);

create table if not exists public.kit_images (
  id           uuid primary key default gen_random_uuid(),
  kit_id       uuid not null references public.kits (id) on delete cascade,
  storage_path text not null unique check (storage_path ~ '^kits/[a-z0-9-]+/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$'),
  alt          text not null check (length(btrim(alt)) between 3 and 200),
  width        int check (width is null or width > 0),
  height       int check (height is null or height > 0),
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists kit_images_kit_idx on public.kit_images (kit_id, sort_order);

-- RLS + grants
alter table public.kits enable row level security;
alter table public.kit_items enable row level security;
alter table public.kit_images enable row level security;

revoke all on table public.kits, public.kit_items, public.kit_images from public, anon, authenticated;
grant select on table public.kits, public.kit_items, public.kit_images to anon;
grant select, insert, update, delete on table public.kits, public.kit_items, public.kit_images
  to authenticated; -- RLS: admins only for writes
grant all on table public.kits, public.kit_items, public.kit_images to service_role;

drop policy if exists "kits: public read published" on public.kits;
create policy "kits: public read published"
  on public.kits for select
  to anon, authenticated
  using (is_published or (select public.is_admin()));

drop policy if exists "kits: admins write" on public.kits;
create policy "kits: admins write"
  on public.kits for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "kit_items: read with kit" on public.kit_items;
create policy "kit_items: read with kit"
  on public.kit_items for select
  to anon, authenticated
  using (exists (select 1 from public.kits k where k.id = kit_id));

drop policy if exists "kit_items: admins write" on public.kit_items;
create policy "kit_items: admins write"
  on public.kit_items for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "kit_images: read with kit" on public.kit_images;
create policy "kit_images: read with kit"
  on public.kit_images for select
  to anon, authenticated
  using (exists (select 1 from public.kits k where k.id = kit_id));

drop policy if exists "kit_images: admins write" on public.kit_images;
create policy "kit_images: admins write"
  on public.kit_images for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Verification
select ops.assert_rls(array['kits', 'kit_items', 'kit_images']);
select ops.assert_grant(t, 'anon', array['SELECT']) from unnest(array['kits', 'kit_items', 'kit_images']) t;
select ops.assert_no_grant(t, 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'])
  from unnest(array['kits', 'kit_items', 'kit_images']) t;
select ops.assert_grant(t, 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE'])
  from unnest(array['kits', 'kit_items', 'kit_images']) t;

insert into public._schema_scripts (number, name)
values (5, 'script_005_kits')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('kits', 'kit_items', 'kit_images')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;
