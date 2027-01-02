-- =============================================================================
-- script_025_seed_twenty_products.sql
-- Number:       025
-- Title:        Add 20 products (published, in stock)
-- Purpose:      Adds the 20 products confirmed by the owner on 2 Jan 2027, with
--               prices, options and pictures. The 20 products already live and
--               the hidden products are not touched.
--               The old hidden "Hard Wire Cutter" already uses the address
--               hard-wire-cutter, so the new one is orthodontic-hard-wire-cutter.
--               Two sets are also shown in Sets & Kits (subcategory_id).
--               SKUs starting with "A9-" are internal and never shown publicly.
-- Depends on:   024
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   delete from public.products where source_ref = 'owner list, 2 Jan 2027';
--   delete from public._schema_scripts where number = 25;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 24) then
    raise exception 'script_025 requires script_024 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 25) then
    raise exception 'script_025 was already applied; nothing was changed';
  end if;
end;
$$;

-- Used at the end to prove that no other product, option or picture changed.
create temporary table _before on commit drop as
select p.id, md5(p::text
  || coalesce((select string_agg(v::text, '' order by v.id) from public.product_variants v where v.product_id = p.id), '')
  || coalesce((select string_agg(i::text, '' order by i.id) from public.product_images i where i.product_id = p.id), '')
  ) as fingerprint
from public.products p;

create temporary table _new (
  sort_order int, category text, also_in text, slug text, sku text, name text, price numeric(10, 2),
  price_unit text, option_names text[], short_description text, synonyms text[],
  image text, width int, height int, alt text
) on commit drop;

insert into _new values
  (21, 'sets-kits', null, 'periotome-set', 'A9-PERIOTOME-SET', 'Periotome Set', 580, 'set', '{}',
   'Thin-bladed instruments used in oral surgery to cut the ligament between tooth and bone. The photo shows 4 instruments.',
   array['periotome', 'periotomes', 'periotome kit'],
   'periotome-set.png', 672, 860,
   'Four periotomes with thin blue blades and ringed metal handles'),
  (22, 'sets-kits', null, 'pdl-root-elevators-set-7-pcs', 'A9-PDL-ELEVATORS-7',
   'PDL Root Elevators Set, 7 pcs', 1380, 'set', '{}',
   '7 root elevators with different tips and colour-coded handle ends. Metal case included.',
   array['pdl elevators', 'pdl elevator set', 'root elevator set'],
   'pdl-root-elevators-set-7-pcs.png', 1152, 864,
   'Seven root elevators with colour-coded handle ends in an open metal case'),
  (23, 'sets-kits', null, 'micro-surgery-instruments-set', 'A9-MICRO-SURGERY-SET',
   'Micro Surgery Instruments Set', 1580, 'set', '{}',
   'Fine blue instruments with textured grips, for micro surgery. The photo shows 5 instruments.',
   array['microsurgery set', 'micro surgical instruments', 'micro surgery kit'],
   'micro-surgery-instruments-set.png', 1152, 864,
   'Five fine blue micro surgery instruments with textured grips'),
  (24, 'sets-kits', null, 'dental-chisel-set', 'A9-CHISEL-SET', 'Dental Chisel Set', 1380, 'set', '{}',
   'Chisels with ringed handles and a mallet, for oral surgery. The photo shows 8 chisels and 1 mallet. Metal case included.',
   array['chisel set', 'bone chisels', 'chisel and mallet'],
   'dental-chisel-set.png', 864, 1152,
   'Eight chisels with blue blades and ringed handles, and a mallet, in a metal case'),
  (25, 'sets-kits', null, 'extraction-forceps-set-10-pcs-premium', 'A9-FORCEPS-PREMIUM-10',
   'Extraction Forceps Set, 10 pcs, Premium', 1180, 'set', '{}',
   'Premium quality set of 10 extraction forceps for upper and lower teeth, in a fitted box.',
   array['premium forceps set', 'premium extraction forceps'],
   'extraction-forceps-set-10-pcs-premium.png', 746, 1200,
   'Ten extraction forceps for upper and lower teeth in a fitted box with blue lining'),
  (26, 'sets-kits', null, 'dental-photo-contrast-set-6-pcs', 'A9-PHOTO-CONTRAST-6',
   'Dental Photo Contrast Set, 6 pcs', 245, 'set', '{}',
   '6 black boards that go behind the teeth in dental photos, so the teeth show clearly.',
   array['photographic ruler', 'contraster', 'contrasters', 'photo contraster', 'dental photography'],
   'dental-photo-contrast-set.png', 1280, 1256,
   'Six black dental photo contrast boards in different shapes'),
  (27, 'impression-trays', 'sets-kits', 'impression-trays-set-8-pcs', 'A9-IMPRESSION-TRAYS-8',
   'Impression Trays Set, 8 pcs', 105, 'set', '{}',
   'Perforated stainless-steel trays, upper and lower, in S, M, L and XL.',
   array['impression tray', 'perforated trays', 'impression tray set'],
   'impression-trays-set-8-pcs.png', 864, 1152,
   'Eight perforated stainless-steel impression trays, upper and lower, with their box'),
  (28, 'restorative-filling-instruments', 'sets-kits', 'composite-filling-set-6-pcs', 'A9-COMPOSITE-SET-6',
   'Composite Filling Set, 6 pcs', 175, 'set', '{}',
   '6 double-ended instruments with gold-coloured tips, for placing and shaping composite fillings.',
   array['composite set', 'composite instruments', 'filling instruments'],
   'composite-filling-set-6-pcs.png', 888, 1599,
   'Six double-ended composite filling instruments with gold-coloured tips in a white tray'),
  (29, 'instrument-trays', null, 'medicine-cup', 'A9-MEDICINE-CUP', 'Medicine Cup', 12, 'each', '{}',
   'Small metal cup for medicine and liquids. Price is for 1 cup.',
   array['metal cup', 'medicine cups'],
   'medicine-cup.png', 1152, 864,
   'Two small metal medicine cups, one standing and one on its side'),
  (30, 'matrix-retainers', null, 'siqveland-matrix-retainer', 'A9-SIQVELAND',
   'Siqveland Matrix Retainer', 22, 'each', array['Width'],
   'Holds a matrix band around the tooth during a filling.',
   array['siqveland', 'matrix band holder', 'matrix retainer'],
   'siqveland-matrix-retainer.png', 864, 1152,
   'Two Siqveland matrix retainers, wide and narrow, with round screw knobs'),
  (31, 'extraction-forceps', null, 'root-extraction-forceps', 'A9-ROOT-FORCEPS',
   'Root Extraction Forceps', 95, 'each', array['Type'],
   'Fine angled forceps for removing broken roots, with gold-coloured handle ends.',
   array['root forceps', 'root tip forceps', 'broken root forceps'],
   'root-extraction-forceps-upper-lower.png', 1152, 864,
   'Two root extraction forceps with fine angled tips and gold-coloured handle ends'),
  (32, 'orthodontic-pliers-instruments', null, 'orthodontic-height-gauge', 'A9-HEIGHT-GAUGE',
   'Orthodontic Height Gauge', 32, 'each', array['Heights'],
   'For checking the height of brackets on the teeth. The photo shows 3 gauges. Price is for 1 gauge.',
   array['bracket gauge', 'bracket height gauge', 'height gauge', 'bracket positioning gauge'],
   'orthodontic-height-gauge.png', 1280, 990,
   'Three metal orthodontic height gauges with sizes in mm, and a close-up of a gauge against a bracket'),
  (33, 'orthodontic-pliers-instruments', null, 'universal-plier', 'A9-UNIVERSAL-PLIER',
   'Universal Plier', 115, null, '{}',
   'Orthodontic plier with slim tips, for holding and bending wire.',
   array['universal pliers', 'wire bending plier'],
   'universal-plier.png', 1152, 864,
   'Universal orthodontic plier with slim tips and plain metal handles'),
  (34, 'orthodontic-pliers-instruments', null, 'orthodontic-hard-wire-cutter', 'A9-HARD-WIRE-CUTTER',
   'Hard Wire Cutter', 125, null, '{}',
   'Orthodontic cutter for hard wire, with gold-coloured handle ends.',
   array['wire cutter', 'wire cutters', 'orthodontic cutter'],
   'hard-wire-cutter.png', 1152, 864,
   'Orthodontic hard wire cutter with gold-coloured handle ends'),
  (35, 'periosteal-elevators', null, 'periosteal-elevator-molt-9', 'A9-MOLT-9',
   'Periosteal Elevator Molt 9', 23, null, '{}',
   'Double-ended elevator for lifting gum tissue from the bone.',
   array['molt 9', 'molt elevator', 'periosteal elevator'],
   'periosteal-elevator-molt-9.png', 864, 1152,
   'Double-ended Molt 9 periosteal elevator, with close-ups of the wide and the narrow end'),
  (36, 'surgical-scissors', null, 'universal-scissors', 'A9-UNIVERSAL-SCISSORS',
   'Universal Scissors', 23, null, '{}',
   'Strong angled scissors with a blunt protected tip and black handles. For bandages and dressings.',
   array['bandage scissors', 'dressing scissors', 'utility scissors'],
   'universal-scissors.png', 1152, 864,
   'Angled universal scissors with a blunt protected tip and black handles'),
  (37, 'needle-holders', null, 'mayo-hegar-needle-holder-tc-18cm', 'A9-MAYO-HEGAR-TC-18',
   'Mayo Hegar Needle Holder TC, 18 cm', 125, null, '{}',
   'TC (tungsten carbide) needle holder with serrated jaws, a ratchet lock and gold-coloured handles.',
   array['mayo hegar', 'needle driver', 'tungsten carbide needle holder'],
   'mayo-hegar-needle-holder-tc-18cm.png', 864, 1152,
   'Mayo Hegar needle holder with serrated jaws, a ratchet lock and gold-coloured ring handles'),
  (38, 'retractors', null, 'nasal-speculum', 'A9-NASAL-SPECULUM', 'Nasal Speculum', 60, null, '{}',
   'Speculum with spring handles and a screw to hold it open.',
   array['speculum', 'nose speculum'],
   'nasal-speculum.png', 1152, 864,
   'Nasal speculum with spring handles and a screw to hold it open'),
  (39, 'scalpel-handles', null, 'scalpel-handle-no-3', 'A9-SCALPEL-HANDLE-3', 'Scalpel Handle No. 3', 10, null, '{}',
   'Flat scalpel handle with a grooved grip. Handle only, blades not included.',
   array['scalpel handle', 'bp handle', 'blade handle'],
   'scalpel-handle-no-3.png', 864, 1152,
   'Flat No. 3 scalpel handle with a grooved grip, without a blade'),
  (40, 'lab-instruments', null, 'plaster-cutter', 'A9-PLASTER-CUTTER', 'Plaster Cutter', 85, null, '{}',
   'Strong cutter with spring handles, for plaster models.',
   array['plaster shears', 'plaster nipper', 'model cutter'],
   'plaster-cutter.png', 1280, 1032,
   'Plaster cutter with curved toothed jaws and spring handles');

create temporary table _var (slug text, label text, sku text, sort_order int) on commit drop;
insert into _var values
  ('siqveland-matrix-retainer', 'Narrow', 'A9-SIQVELAND-N', 10),
  ('siqveland-matrix-retainer', 'Wide', 'A9-SIQVELAND-W', 20),
  ('root-extraction-forceps', 'Upper', 'A9-ROOT-FORCEPS-U', 10),
  ('root-extraction-forceps', 'Lower', 'A9-ROOT-FORCEPS-L', 20),
  ('orthodontic-height-gauge', '2.0/2.5/3.0/3.5 mm', 'A9-HEIGHT-GAUGE-20', 10),
  ('orthodontic-height-gauge', '3.5/4.0/4.5/5.0 mm', 'A9-HEIGHT-GAUGE-35', 20),
  ('orthodontic-height-gauge', '4.0/4.5/5.0/6.0 mm', 'A9-HEIGHT-GAUGE-40', 30);

-- An address that already exists stops the script, so nothing is overwritten.
insert into public.products
  (slug, sku, name, category_id, subcategory_id, brand_mark, price, price_unit, stock,
   short_description, synonyms, option_names, option_required,
   is_featured, is_published, sort_order, source_ref)
select n.slug, n.sku, n.name, c.id, s.id, '', n.price, n.price_unit, 'in_stock',
       n.short_description, n.synonyms, n.option_names,
       exists (select 1 from _var v where v.slug = n.slug),
       false, true, n.sort_order, 'owner list, 2 Jan 2027'
from _new n
join public.categories c on c.slug = n.category
left join public.categories s on s.slug = n.also_in;

insert into public.product_images (product_id, storage_path, alt, width, height, sort_order)
select p.id, 'popular-products/' || n.image, n.alt, n.width, n.height, 10
from _new n
join public.products p on p.slug = n.slug;

-- Options carry no price of their own: they use the product price.
insert into public.product_variants (product_id, label, sku, stock, sort_order)
select p.id, v.label, v.sku, 'in_stock', v.sort_order
from _var v
join public.products p on p.slug = v.slug;

do $$
begin
  if (select count(*) from public.product_images i join public.products p on p.id = i.product_id
      join _new n on n.slug = p.slug) <> 20 then
    raise exception 'Expected 20 products with a photo (is a category missing?)';
  end if;
  if (select count(*) from public.product_variants v join public.products p on p.id = v.product_id
      join _new n on n.slug = p.slug) <> 7 then
    raise exception 'Expected 7 product options';
  end if;
  if (select count(*) from public.products p join _new n on n.slug = p.slug
      where p.subcategory_id is not null) <> 2 then
    raise exception 'Expected 2 sets that are also in Sets & Kits';
  end if;
  if exists (
    select 1 from _before b
    left join public.products p on p.id = b.id
    where p.id is null or b.fingerprint <> md5(p::text
      || coalesce((select string_agg(v::text, '' order by v.id) from public.product_variants v where v.product_id = p.id), '')
      || coalesce((select string_agg(i::text, '' order by i.id) from public.product_images i where i.product_id = p.id), ''))
  ) then
    raise exception 'Another product would change; nothing was applied';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (25, 'script_025_seed_twenty_products');

commit;

-- Expect 20 rows, all in_stock, and total_on_site = 40 in every row.
select p.name, p.price, p.price_unit, p.stock, c.name as category,
       (select string_agg(v.label, ' | ' order by v.sort_order)
        from public.product_variants v where v.product_id = p.id) as options,
       (select count(*) from public.products x where x.is_published) as total_on_site
from public.products p
join public.categories c on c.id = p.category_id
where p.source_ref = 'owner list, 2 Jan 2027'
order by p.sort_order;
