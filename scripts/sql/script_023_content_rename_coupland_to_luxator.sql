-- =============================================================================
-- script_023_content_rename_coupland_to_luxator.sql
-- Number:       023
-- Title:        Rename "Coupland Root Elevator" to "Luxator"
-- Purpose:      Same product, new name, description, address, search words and
--               photo text (owner, 30 Dec 2026). The picture is the same; only
--               its file name changes, because file names are public. The old
--               address gets a permanent redirect. Price, stock and category
--               stay the same, and no other product is touched.
-- Depends on:   022
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   delete from public.redirects where from_path = '/product/coupland-root-elevator';
--   update public.products set slug = 'coupland-root-elevator',
--     name = 'Coupland Root Elevator', sku = 'A9-ELEVATOR-COUPLAND',
--     short_description = 'Root elevator with a gouge-shaped tip, for loosening teeth and roots. The photo shows 4 tip widths. Sold singly. Tell us the width you need on WhatsApp.',
--     synonyms = array['coupland', 'coupland elevator', 'dental elevator']
--     where slug = 'luxator';
--   update public.product_images set storage_path = 'popular-products/coupland-elevators.png',
--     alt = 'Four Coupland root elevators with gouge-shaped tips, from narrow to wide'
--     where storage_path = 'popular-products/luxators.png';
--   (and rename the photo file back in public/popular-products)
--   delete from public._schema_scripts where number = 23;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 22) then
    raise exception 'script_023 requires script_022 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 23) then
    raise exception 'script_023 was already applied; nothing was changed';
  end if;
  if exists (select 1 from public.products where slug = 'luxator')
     or exists (select 1 from public.redirects where from_path = '/product/luxator') then
    raise exception 'The address /product/luxator is already in use; nothing was changed';
  end if;
end;
$$;

-- Used at the end to prove that nothing else changed.
create temporary table _before on commit drop as
select p.id, p.slug, p.price, p.stock, p.category_id, p.is_published, md5(p::text) as fingerprint
from public.products p;

update public.product_images i
set storage_path = 'popular-products/luxators.png',
    alt = 'Four luxators with thin blades, from narrow to wide'
from public.products p
where p.id = i.product_id and p.slug = 'coupland-root-elevator'
  and i.storage_path = 'popular-products/coupland-elevators.png';

update public.products
set slug = 'luxator',
    name = 'Luxator',
    sku = 'A9-ELEVATOR-LUXATOR',
    short_description = 'A root elevator with a thin, narrow blade, for loosening a tooth before extraction. The photo shows 4 tip widths. Sold singly. Tell us the width you need on WhatsApp.',
    synonyms = array['luxator', 'luxating elevator', 'root elevator', 'dental elevator']
where slug = 'coupland-root-elevator';

insert into public.redirects (from_path, to_path, status_code)
values ('/product/coupland-root-elevator', '/product/luxator', 301);

do $$
begin
  if (select count(*) from public.products p join _before b on b.id = p.id
      join public.product_images i on i.product_id = p.id
      where p.slug = 'luxator' and b.slug = 'coupland-root-elevator'
        and i.storage_path = 'popular-products/luxators.png'
        and p.price = b.price and p.stock = b.stock and p.category_id = b.category_id
        and p.is_published = b.is_published) <> 1 then
    raise exception 'The product or its photo was not found as expected; nothing was applied';
  end if;
  if exists (select 1 from public.products p join public.product_images i on i.product_id = p.id
             where p.slug = 'luxator' and (p::text ilike '%coupland%' or i::text ilike '%coupland%')) then
    raise exception 'The word Coupland is still used on this product; nothing was applied';
  end if;
  if (select count(*) from public.products) <> (select count(*) from _before)
     or exists (select 1 from _before b left join public.products p on p.id = b.id
                where p.id is null
                   or (b.slug <> 'coupland-root-elevator' and md5(p::text) <> b.fingerprint)) then
    raise exception 'Another product would change; nothing was applied';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (23, 'script_023_content_rename_coupland_to_luxator');

commit;

-- Expect 1 row: Luxator, luxator, 45.00, in_stock, popular-products/luxators.png,
-- /product/coupland-root-elevator, 301.
select p.name, p.slug, p.price, p.stock, i.storage_path as photo,
       r.from_path as old_address, r.status_code
from public.products p
join public.product_images i on i.product_id = p.id
join public.redirects r on r.to_path = '/product/' || p.slug
where p.slug = 'luxator';
