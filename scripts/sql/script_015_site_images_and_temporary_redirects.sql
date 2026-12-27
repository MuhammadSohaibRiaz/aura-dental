-- =============================================================================
-- script_015_site_images_and_temporary_redirects.sql
-- Number:       015
-- Title:        Allow site-hosted product pictures and temporary redirects
-- Purpose:      * product_images.storage_path may also name a file shipped with
--                 the website: popular-products/<file> = public/popular-products/<file>.
--                 Admin uploads (products/<slug>/<file>) work exactly as before.
--               * redirects.status_code may also be 307 (temporary), for products
--                 that are hidden for now and may come back.
--               No rows are changed.
-- Depends on:   014
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK (only while no row uses the new values):
--   alter table public.product_images drop constraint product_images_storage_path_check;
--   alter table public.product_images add constraint product_images_storage_path_check
--     check (storage_path ~ '^products/[a-z0-9-]+/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$');
--   alter table public.redirects drop constraint redirects_status_code_check;
--   alter table public.redirects add constraint redirects_status_code_check
--     check (status_code in (301, 308));
--   delete from public._schema_scripts where number = 15;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 14) then
    raise exception 'script_015 requires script_014 to be applied first';
  end if;
end;
$$;

alter table public.product_images drop constraint if exists product_images_storage_path_check;
alter table public.product_images add constraint product_images_storage_path_check
  check (storage_path ~ '^(products/[a-z0-9-]+|popular-products)/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$');

alter table public.redirects drop constraint if exists redirects_status_code_check;
alter table public.redirects add constraint redirects_status_code_check
  check (status_code in (301, 307, 308));

-- Verification
select ops.assert_rls(array['product_images', 'redirects']);
select ops.assert_no_grant('product_images', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);
select ops.assert_no_grant('redirects', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);

insert into public._schema_scripts (number, name)
values (15, 'script_015_site_images_and_temporary_redirects')
on conflict do nothing;

commit;

-- Expect 2 rows; the definitions mention popular-products and 307.
select conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conname in ('product_images_storage_path_check', 'redirects_status_code_check')
order by conname;
