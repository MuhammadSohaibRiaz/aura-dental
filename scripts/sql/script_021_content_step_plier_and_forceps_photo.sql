-- =============================================================================
-- script_021_content_step_plier_and_forceps_photo.sql
-- Number:       021
-- Title:        Rename Step Plier to "Step Plier TC"; second photo for the adult forceps set
-- Purpose:      Two updates confirmed by the owner on 29 Dec 2026:
--               * step-plier: new name and description. Address, price, sizes
--                 and photo stay the same.
--               * extraction-forceps-set-10-pcs: the box photo is added after
--                 the current photo.
--               No other product is touched.
-- Depends on:   020
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   update public.products set name = 'Step Plier', short_description =
--     'Orthodontic plier for making step bends in archwires. Gold-coloured handles.'
--     where slug = 'step-plier';
--   delete from public.product_images
--     where storage_path = 'popular-products/extraction-forceps-set-10-pcs-box.png';
--   delete from public._schema_scripts where number = 21;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 20) then
    raise exception 'script_021 requires script_020 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 21) then
    raise exception 'script_021 was already applied; nothing was changed';
  end if;
end;
$$;

-- Used at the end to prove that nothing else changed.
create temporary table _before on commit drop as
select p.id, p.slug, p.price, md5(p::text) as fingerprint from public.products p;

update public.products
set name = 'Step Plier TC',
    short_description = 'TC (tungsten carbide) orthodontic plier for making step bends in archwires. Gold-coloured handles.'
where slug = 'step-plier';

insert into public.product_images (product_id, storage_path, alt, width, height, sort_order)
select p.id, 'popular-products/extraction-forceps-set-10-pcs-box.png',
       'The ten adult extraction forceps in a white box with a red fitted tray', 710, 510,
       (select max(i.sort_order) + 10 from public.product_images i where i.product_id = p.id)
from public.products p
where p.slug = 'extraction-forceps-set-10-pcs';

do $$
begin
  if (select count(*) from public.products where slug = 'step-plier' and name = 'Step Plier TC') <> 1 then
    raise exception 'Step Plier was not found; nothing was applied';
  end if;
  if (select count(*) from public.product_images i join public.products p on p.id = i.product_id
      where p.slug = 'extraction-forceps-set-10-pcs') <> 2 then
    raise exception 'Expected 2 photos on the adult forceps set; nothing was applied';
  end if;
  if exists (select 1 from _before b left join public.products p on p.id = b.id
             where p.id is null or p.price is distinct from b.price or p.slug <> b.slug
                or (p.slug <> 'step-plier' and md5(p::text) <> b.fingerprint)) then
    raise exception 'Another product or a price would change; nothing was applied';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (21, 'script_021_content_step_plier_and_forceps_photo');

commit;

-- Expect 2 rows: Adult Extraction Forceps Set (900.00, 2 photos, first photo
-- without "box") and Step Plier TC (200.00, 1 photo).
select p.name, p.price, count(i.*) as photos,
       string_agg(replace(i.storage_path, 'popular-products/', ''), ' | ' order by i.sort_order) as photo_order
from public.products p
join public.product_images i on i.product_id = p.id
where p.slug in ('step-plier', 'extraction-forceps-set-10-pcs')
group by p.id, p.name, p.price
order by p.name;
