-- =============================================================================
-- script_022_seed_three_root_elevators.sql
-- Number:       022
-- Title:        Add 3 root elevators: Coupland, Cryer, Warwick James
-- Purpose:      Adds 3 products to Elevators & Luxators, RM 45 each, in stock
--               (owner, 29 Dec 2026). The old hidden "Coupland Elevator"
--               (coupland-elevator) stays hidden; no other product is touched.
--               SKUs starting with "A9-" are internal and never shown publicly.
-- Depends on:   021
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   delete from public.products where source_ref = 'owner list, 29 Dec 2026';
--   delete from public._schema_scripts where number = 22;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 21) then
    raise exception 'script_022 requires script_021 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 22) then
    raise exception 'script_022 was already applied; nothing was changed';
  end if;
end;
$$;

create temporary table _before on commit drop as
select p.id, md5(p::text) as fingerprint from public.products p;

create temporary table _new (
  sort_order int, slug text, sku text, name text, short_description text, synonyms text[],
  image text, width int, height int, alt text
) on commit drop;
insert into _new values
  (18, 'coupland-root-elevator', 'A9-ELEVATOR-COUPLAND', 'Coupland Root Elevator',
   'Root elevator with a gouge-shaped tip, for loosening teeth and roots. The photo shows 4 tip widths. Sold singly. Tell us the width you need on WhatsApp.',
   array['coupland', 'coupland elevator', 'dental elevator'],
   'coupland-elevators.png', 793, 793,
   'Four Coupland root elevators with gouge-shaped tips, from narrow to wide'),
  (19, 'cryer-root-elevator', 'A9-ELEVATOR-CRYER', 'Cryer Root Elevator',
   'Root elevator with a triangular, pointed tip, for lifting out broken roots. Sold singly. Tell us on WhatsApp if you need left or right.',
   array['cryer', 'cryer elevator', 'dental elevator'],
   'cryer-elevators.jpeg', 1001, 992,
   'Two Cryer root elevators, left and right, with close-ups of the triangular pointed tips'),
  (20, 'warwick-james-root-elevator', 'A9-ELEVATOR-WARWICK-JAMES', 'Warwick James Root Elevator',
   'Slim root elevator for loosening small teeth and roots. The photo shows 3 tip shapes. Sold singly. Tell us the shape you need on WhatsApp.',
   array['warwick james', 'warwick james elevator', 'dental elevator'],
   'warwick-james-elevators.jpeg', 1056, 957,
   'Three slim Warwick James root elevators: one straight tip and two curved tips');

-- An address that already exists stops the script, so nothing is overwritten.
insert into public.products
  (slug, sku, name, category_id, brand_mark, price, stock, short_description, synonyms,
   is_featured, is_published, sort_order, source_ref)
select n.slug, n.sku, n.name, c.id, '', 45, 'in_stock', n.short_description, n.synonyms,
       false, true, n.sort_order, 'owner list, 29 Dec 2026'
from _new n
join public.categories c on c.slug = 'elevators-luxators';

insert into public.product_images (product_id, storage_path, alt, width, height, sort_order)
select p.id, 'popular-products/' || n.image, n.alt, n.width, n.height, 10
from _new n
join public.products p on p.slug = n.slug;

do $$
begin
  if (select count(*) from public.product_images i join public.products p on p.id = i.product_id
      join _new n on n.slug = p.slug) <> 3 then
    raise exception 'Expected 3 products with a photo (is the category missing?)';
  end if;
  if exists (select 1 from _before b left join public.products p on p.id = b.id
             where p.id is null or md5(p::text) <> b.fingerprint) then
    raise exception 'Another product would change; nothing was applied';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (22, 'script_022_seed_three_root_elevators');

commit;

-- Expect 4 rows, all RM 45.00 and in_stock: Root Elevators, Serrated Tip;
-- Coupland; Cryer; Warwick James. The old Coupland Elevator must not be here.
select p.name, p.price, p.stock, i.storage_path as photo
from public.products p
join public.categories c on c.id = p.category_id
left join public.product_images i on i.product_id = p.id
where c.slug = 'elevators-luxators' and p.is_published
order by p.sort_order;
