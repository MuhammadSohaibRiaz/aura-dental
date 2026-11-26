-- =============================================================================
-- script_003_categories.sql
-- Number:       003
-- Title:        Categories (with optional subcategories)
-- Purpose:      Category tree for /instruments/[category]/[sub]. A row with
--               parent_id = null is a top-level category; otherwise a
--               subcategory. Slugs are globally unique and URL-safe.
--               anon: SELECT published rows. Admins: full access.
-- Depends on:   002
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.categories cascade;
--   delete from public._schema_scripts where number = 3;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 2) then
    raise exception 'script_003 requires script_002 to be applied first';
  end if;
end;
$$;

create table if not exists public.categories (
  id               uuid primary key default gen_random_uuid(),
  parent_id        uuid references public.categories (id) on delete restrict,
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null check (length(btrim(name)) between 2 and 80),
  short_name       text,
  -- 150-250 word intro shown above the product grid (Phase 6 copy).
  intro            text,
  -- Short buying guide shown below the grid.
  buying_guide     text,
  -- [{ "question": "...", "answer": "..." }] — genuine FAQs only.
  faqs             jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  meta_title       text check (meta_title is null or length(meta_title) <= 70),
  meta_description text check (meta_description is null or length(meta_description) <= 170),
  sort_order       int not null default 0,
  is_published     boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);

create index if not exists categories_parent_idx on public.categories (parent_id, sort_order);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- RLS + grants
alter table public.categories enable row level security;
revoke all on table public.categories from public, anon, authenticated;
grant select on table public.categories to anon;
grant select, insert, update, delete on table public.categories to authenticated; -- RLS: admins only for writes
grant all on table public.categories to service_role;

drop policy if exists "categories: public read published" on public.categories;
create policy "categories: public read published"
  on public.categories for select
  to anon, authenticated
  using (is_published or (select public.is_admin()));

drop policy if exists "categories: admins write" on public.categories;
create policy "categories: admins write"
  on public.categories for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Verification
select ops.assert_rls(array['categories']);
select ops.assert_grant('categories', 'anon', array['SELECT']);
select ops.assert_no_grant('categories', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);
select ops.assert_grant('categories', 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE']);

insert into public._schema_scripts (number, name)
values (3, 'script_003_categories')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'categories'
  and grantee in ('anon', 'authenticated', 'service_role')
order by grantee, privilege_type;
