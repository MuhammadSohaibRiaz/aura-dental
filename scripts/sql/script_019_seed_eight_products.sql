-- =============================================================================
-- script_019_seed_eight_products.sql
-- Number:       019
-- Title:        Add 8 products (published, in stock)
-- Purpose:      Adds the 8 products supplied by the owner on 28 Dec 2026, with
--               prices, options and pictures. A product that already exists
--               under the same address (slug) is updated, never added twice.
--               The 9 products already live and the hidden products are not touched.
--               SKUs starting with "A9-" are internal and never shown publicly.
--               brand_mark is empty because the mark on these items is not confirmed.
-- Depends on:   018
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   delete from public.products where source_ref = 'owner list, 28 Dec 2026';
--   delete from public._schema_scripts where number = 19;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 18) then
    raise exception 'script_019 requires script_018 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 19) then
    raise exception 'script_019 was already applied; nothing was changed';
  end if;
end;
$$;

-- Used at the end to prove that no other product changed.
create temporary table _before on commit drop as
select p.id, md5(p::text) as fingerprint from public.products p;

create temporary table _new (
  sort_order int, category text, slug text, sku text, name text, price numeric(10, 2),
  short_description text, synonyms text[], option_names text[]
) on commit drop;

-- Castroviejo has no price of its own: the price depends on the size.
insert into _new values
  (10, 'orthodontic-pliers-instruments', 'step-plier', 'A9-STEP-PLIER', 'Step Plier', 200,
   'Orthodontic plier for making step bends in archwires. Gold-coloured handles.',
   array['step pliers', 'step bend plier', 'orthodontic plier'], array['Size']),
  (11, 'sets-kits', 'extraction-forceps-set-10-pcs', 'A9-FORCEPS-ADULT-10',
   'Adult Extraction Forceps Set, 10 pcs', 900,
   'Set of 10 dental forceps for extracting adult teeth, upper and lower.',
   array['dental forceps adult', 'extracting forceps adult', 'adult forceps set'], '{}'),
  (12, 'sets-kits', 'child-forceps-kit-7-pcs', 'A9-FORCEPS-CHILD-7',
   'Child Extraction Forceps Kit, 7 pcs', 550,
   '7 small dental forceps for extracting children''s teeth, with spring handles, in a fitted box.',
   array['dental forceps child', 'extracting forceps baby', 'child forceps'], '{}'),
  (13, 'implant-surgical-instruments', 'implant-torque-wrench', 'A9-TORQUE-WRENCH',
   'Implant Torque Wrench', 160,
   'Torque wrench for implant work. Sold singly, drivers not included. Tell us your implant system on WhatsApp so we can check the fit before you order.',
   array['torque wrench', 'implant wrench'], array['Type']),
  (14, 'implant-surgical-instruments', 'implant-driver', 'A9-IMPLANT-DRIVER',
   'Implant Driver', 55,
   'Sold singly. Tell us your implant system and the size you need on WhatsApp before you order.',
   array['hand driver', 'hex driver', 'implant screwdriver'], array['Type']),
  (15, 'sets-kits', 'sinus-lift-kit', 'A9-SINUS-LIFT-KIT', 'Sinus Lift Kit', 1350,
   'Sinus lift instruments and parts in a case. Ask us on WhatsApp for the full contents list.',
   array['sinus lift set', 'sinus lift instruments'], '{}'),
  (16, 'needle-holders', 'castroviejo-needle-holder', 'A9-CASTROVIEJO',
   'Castroviejo Needle Holder', null,
   'Fine needle holder with a spring handle and a lock. We confirm the size and head on WhatsApp before sending.',
   array['castroviejo', 'needle driver'], array['Size', 'Head']),
  (17, 'elevators-luxators', 'root-elevators-serrated-tip', 'A9-ROOT-ELEVATOR',
   'Root Elevators, Serrated Tip', 45,
   'Root elevators with a serrated tip and a short, wide handle. Sold singly. Tell us the tip size you need on WhatsApp.',
   array['root elevator', 'dental elevator', 'serrated elevator'], '{}');

create temporary table _img (
  slug text, image text, width int, height int, sort_order int, alt text
) on commit drop;
insert into _img values
  ('step-plier', 'step-plier.png', 720, 720, 10,
   'Three gold-coloured step pliers labelled 0.50 mm, 0.75 mm and 1.0 mm'),
  ('extraction-forceps-set-10-pcs', 'extraction-forceps-set-10-pcs.png', 720, 720, 10,
   'Ten adult extraction forceps for upper and lower teeth, laid out in two rows'),
  ('child-forceps-kit-7-pcs', 'child-forceps-kit-7-pcs.png', 639, 744, 10,
   'Seven small extraction forceps with spring handles in a red fitted box'),
  ('implant-torque-wrench', 'implant-torque-wrench.png', 610, 590, 10,
   'Three implant torque wrenches: 10-40 Ncm with a grooved end, 10-40 Ncm with a textured end, and 10-70 Ncm bar type'),
  ('implant-driver', 'implant-driver-hand.png', 624, 546, 10,
   'Four implant hand drivers with round metal grips and different tips'),
  ('implant-driver', 'implant-driver-hex.png', 894, 832, 20,
   'Four implant hex drivers with green, yellow, blue and red rings'),
  ('sinus-lift-kit', 'sinus-lift-kit.png', 641, 870, 10,
   'Open sinus lift case with four double-ended instruments and rows of small parts'),
  ('castroviejo-needle-holder', 'castroviejo-needle-holder.png', 912, 912, 10,
   'Two Castroviejo needle holders, 14 cm and 16 cm, with close-ups of the straight and curved heads'),
  ('root-elevators-serrated-tip', 'root-elevators.png', 720, 720, 10,
   'Six root elevators with serrated tips and short, wide metal handles');

create temporary table _var (
  slug text, label text, sku text, price numeric(10, 2), sort_order int, image text
) on commit drop;
insert into _var values
  ('step-plier', '0.5 mm', 'A9-STEP-PLIER-050', null, 10, null),
  ('step-plier', '0.75 mm', 'A9-STEP-PLIER-075', null, 20, null),
  ('step-plier', '1.0 mm', 'A9-STEP-PLIER-100', null, 30, null),
  ('implant-torque-wrench', '10-40 Ncm, grooved end', 'A9-TORQUE-WRENCH-40G', null, 10, null),
  ('implant-torque-wrench', '10-40 Ncm, textured end', 'A9-TORQUE-WRENCH-40T', null, 20, null),
  ('implant-torque-wrench', '10-70 Ncm, bar type', 'A9-TORQUE-WRENCH-70B', null, 30, null),
  ('implant-driver', 'Hand driver', 'A9-IMPLANT-DRIVER-HAND', null, 10, 'implant-driver-hand.png'),
  ('implant-driver', 'Hex driver', 'A9-IMPLANT-DRIVER-HEX', null, 20, 'implant-driver-hex.png'),
  ('castroviejo-needle-holder', '14 cm, Straight', 'A9-CASTROVIEJO-14S', 160, 10, null),
  ('castroviejo-needle-holder', '14 cm, Curved', 'A9-CASTROVIEJO-14C', 160, 20, null),
  ('castroviejo-needle-holder', '16 cm, Straight', 'A9-CASTROVIEJO-16S', 200, 30, null),
  ('castroviejo-needle-holder', '16 cm, Curved', 'A9-CASTROVIEJO-16C', 200, 40, null);

insert into public.products
  (slug, sku, name, category_id, brand_mark, price, stock, short_description, synonyms,
   option_names, is_featured, is_published, sort_order, source_ref)
select n.slug, n.sku, n.name, c.id, '', n.price, 'in_stock', n.short_description, n.synonyms,
       n.option_names, false, true, n.sort_order, 'owner list, 28 Dec 2026'
from _new n
join public.categories c on c.slug = n.category
on conflict (slug) do update set
  name = excluded.name, category_id = excluded.category_id, brand_mark = excluded.brand_mark,
  price = excluded.price, compare_at_price = null, stock = excluded.stock,
  short_description = excluded.short_description, synonyms = excluded.synonyms,
  option_names = excluded.option_names, is_published = true,
  sort_order = excluded.sort_order, source_ref = excluded.source_ref;

-- Pictures and options are replaced for these 8 products only.
delete from public.product_images
where product_id in (select id from public.products where slug in (select slug from _new));
delete from public.product_variants
where product_id in (select id from public.products where slug in (select slug from _new));

insert into public.product_images (product_id, storage_path, alt, width, height, sort_order)
select p.id, 'popular-products/' || i.image, i.alt, i.width, i.height, i.sort_order
from _img i
join public.products p on p.slug = i.slug;

insert into public.product_variants (product_id, label, sku, price, stock, sort_order, image_path)
select p.id, v.label, v.sku, v.price, 'in_stock', v.sort_order, 'popular-products/' || v.image
from _var v
join public.products p on p.slug = v.slug;

do $$
begin
  if (select count(*) from public.products p join _new n on n.slug = p.slug
      where p.is_published
        and exists (select 1 from public.product_images i where i.product_id = p.id)) <> 8 then
    raise exception 'Expected 8 published products with a picture (is a category missing?)';
  end if;
  if (select count(*) from public.product_variants v join public.products p on p.id = v.product_id
      join _new n on n.slug = p.slug) <> 12 then
    raise exception 'Expected 12 product options';
  end if;
  if exists (select 1 from _before b left join public.products p on p.id = b.id
             where p.id is null
                or (p.slug not in (select slug from _new) and md5(p::text) <> b.fingerprint)) then
    raise exception 'Another product would change; nothing was applied';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (19, 'script_019_seed_eight_products');

commit;

-- Expect 17 rows: the 9 products already live (sort_order 1-9), then the 8 new ones.
select p.sort_order, p.name, p.price, p.stock, c.name as category,
       (select string_agg(v.label || coalesce(' RM ' || v.price, ''), ' | ' order by v.sort_order)
        from public.product_variants v where v.product_id = p.id) as options
from public.products p
join public.categories c on c.id = p.category_id
where p.is_published
order by p.sort_order, p.name;
