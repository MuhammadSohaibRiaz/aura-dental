-- =============================================================================
-- script_018_product_options.sql
-- Number:       018
-- Title:        Named product options and a picture per option
-- Purpose:      products.option_names names the choices on the product page, for
--               example {Size,Head}. With several names, each variant label has
--               one comma-separated part per name ("16 cm, Curved").
--               product_variants.image_path is the picture shown for an option;
--               it must be the storage_path of one of the product's images.
-- Depends on:   017
-- Re-runnable:  yes. Existing products do not change (empty names, no picture).
--
-- ROLLBACK:
--   alter table public.product_variants drop column image_path;
--   alter table public.products drop column option_names;
--   delete from public._schema_scripts where number = 18;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 17) then
    raise exception 'script_018 requires script_017 to be applied first';
  end if;
end;
$$;

alter table public.products
  add column if not exists option_names text[] not null default '{}';

alter table public.product_variants
  add column if not exists image_path text;

alter table public.product_variants drop constraint if exists product_variants_image_path_check;
alter table public.product_variants add constraint product_variants_image_path_check
  check (image_path is null
    or image_path ~ '^(products/[a-z0-9-]+|popular-products)/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$');

-- Verification
select ops.assert_rls(array['products', 'product_variants']);
select ops.assert_no_grant('products', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);
select ops.assert_no_grant('product_variants', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);

insert into public._schema_scripts (number, name)
values (18, 'script_018_product_options')
on conflict do nothing;

commit;

-- Expect 2 rows: option_names and image_path.
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public' and column_name in ('option_names', 'image_path')
order by table_name desc;
