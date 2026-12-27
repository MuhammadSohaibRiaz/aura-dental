-- =============================================================================
-- script_016_seed_popular_products.sql
-- Number:       016
-- Title:        Seed the 9 popular products (published, in stock)
-- Purpose:      Adds the "Sets & Kits" category and 9 products with the prices,
--               descriptions and pictures supplied by the owner (Dec 2026).
--               The Examination Set has sizes Small / Medium / Large; the price
--               is stored once, on the product, so every size is RM 45.
--               SKUs starting with "A9-" are internal and never shown publicly.
--               Fields the owner did not give (material, codes, sizes) stay empty.
-- Depends on:   015
-- Re-runnable:  yes (only inserts what is missing; never changes existing rows)
--
-- ROLLBACK:
--   delete from public.products where sku like 'A9-%';   -- images/variants cascade
--   delete from public.categories where slug = 'sets-kits';
--   delete from public._schema_scripts where number = 16;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 15) then
    raise exception 'script_016 requires script_015 to be applied first';
  end if;
end;
$$;

insert into public.categories (slug, name, short_name, intro, sort_order, is_published)
values (
  'sets-kits',
  'Sets & Kits',
  'Sets & Kits',
  'Instrument sets packed together and sold at one price. Choose the size you need, then order on WhatsApp.',
  5,
  true
)
on conflict (slug) do nothing;

create temporary table _popular (
  sort_order int, category text, slug text, sku text, name text, price numeric(10, 2),
  short_description text, synonyms text[], image text, width int, height int, alt text
) on commit drop;

insert into _popular values
  (1, 'sets-kits', 'examination-set', 'A9-EXAM-SET', 'Examination Set', 45,
   'Mouth mirror, probe and tweezers on a metal tray. Available in small, medium and large.',
   array['exam set', 'examination kit', 'mirror probe tweezers', 'diagnostic set'],
   'examination-set.png', 864, 584,
   'Three examination sets in large, medium and small: each metal tray holds a mouth mirror, probe and tweezers'),
  (2, 'tissue-dressing-forceps', 'tweezers', 'A9-TWEEZERS', 'Tweezers', 12,
   'Angled dental tweezers with serrated tips and a textured grip. For picking up and placing cotton, gauze and small items.',
   array['dental tweezers', 'college tweezers', 'cotton pliers', 'dressing pliers'],
   'tweezers.png', 1152, 1152,
   'Angled dental tweezers with serrated tips and a textured grip'),
  (3, 'probes-explorers', 'probe', 'A9-PROBE', 'Probe', 12,
   'Single-ended probe with a curved, pointed tip and a textured grip. For examining tooth surfaces.',
   array['dental probe', 'explorer'],
   'probe.png', 1152, 1152,
   'Single-ended dental probe with a curved, pointed tip and a textured grip'),
  (4, 'mirrors', 'mirror-handle', 'A9-MIRROR-HANDLE', 'Mirror Handle', 10,
   'Threaded handle for a screw-in mouth mirror, with a textured grip. Handle only, mirror head not included.',
   array['mouth mirror handle'],
   'mirror-handle.png', 1152, 1152,
   'Threaded mouth mirror handle with a textured grip, without a mirror head'),
  (5, 'amalgam-instruments', 'ball-burnisher', 'A9-BALL-BURNISHER', 'Ball Burnisher', 14,
   'Double-ended burnisher with a small and a large ball tip. For smoothing and shaping filling material.',
   array['burnisher', 'double-ended burnisher'],
   'ball-burnisher.png', 1152, 1152,
   'Double-ended ball burnisher with a small ball tip on one end and a large ball tip on the other'),
  (6, 'orthodontic-pliers-instruments', 'weingart-plier', 'A9-WEINGART-PLIER', 'Weingart Plier', 100,
   'Orthodontic plier with slim, curved, serrated tips. For placing and removing archwires.',
   array['weingart pliers', 'orthodontic plier', 'archwire plier'],
   'weingart-plier.png', 1152, 1152,
   'Weingart orthodontic plier with slim, curved, serrated tips'),
  (7, 'surgical-scissors', 'iris-scissors-straight', 'A9-IRIS-STRAIGHT', 'Iris Scissors, Straight', 50,
   'Fine-pointed scissors with straight blades and gold-coloured handles. Silver handles are available on request.',
   array['iris scissor', 'straight scissors'],
   'iris-scissors-straight.png', 1152, 1152,
   'Iris scissors with straight, fine-pointed blades and gold-coloured handles'),
  (8, 'surgical-scissors', 'iris-scissors-curved', 'A9-IRIS-CURVED', 'Iris Scissors, Curved', 50,
   'Fine-pointed scissors with curved blades and gold-coloured handles. Silver handles are available on request.',
   array['iris scissor', 'curved scissors'],
   'iris-scissors-curved.png', 1152, 1152,
   'Iris scissors with curved, fine-pointed blades and gold-coloured handles'),
  (9, 'needle-holders', 'mathieu-needle-holder', 'A9-MATHIEU', 'Mathieu Needle Holder', 75,
   'Needle holder with serrated jaws and a ratchet lock that works by squeezing the handles.',
   array['mathieu', 'needle driver'],
   'mathieu-needle-holder.png', 1152, 1152,
   'Mathieu needle holder with serrated jaws and a ratchet lock between the handles');

insert into public.products
  (slug, sku, name, category_id, price, stock, short_description, synonyms,
   is_featured, is_published, sort_order, source_ref)
select p.slug, p.sku, p.name, c.id, p.price, 'in_stock', p.short_description, p.synonyms,
       true, true, p.sort_order, 'owner list, 27 Dec 2026'
from _popular p
join public.categories c on c.slug = p.category
on conflict do nothing;

insert into public.product_images (product_id, storage_path, alt, width, height, sort_order)
select pr.id, 'popular-products/' || p.image, p.alt, p.width, p.height, 10
from _popular p
join public.products pr on pr.sku = p.sku
on conflict do nothing;

-- Sizes carry no price of their own: they use the product price.
insert into public.product_variants (product_id, label, sku, stock, sort_order)
select pr.id, v.label, v.sku, 'in_stock', v.sort_order
from public.products pr
cross join (values ('Small', 'A9-EXAM-SET-S', 10), ('Medium', 'A9-EXAM-SET-M', 20),
                   ('Large', 'A9-EXAM-SET-L', 30)) as v (label, sku, sort_order)
where pr.sku = 'A9-EXAM-SET'
on conflict do nothing;

do $$
begin
  if (select count(*) from public.products pr join public.product_images i on i.product_id = pr.id
      join _popular p on p.sku = pr.sku and p.slug = pr.slug) <> 9 then
    raise exception 'Expected 9 products with a picture (is one of the names already in use?)';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (16, 'script_016_seed_popular_products')
on conflict do nothing;

commit;

-- Expect 9 rows; sizes = 3 on the Examination Set.
select p.name, p.price, p.stock, c.name as category, i.storage_path,
       (select count(*) from public.product_variants v where v.product_id = p.id) as sizes
from public.products p
join public.categories c on c.id = p.category_id
join public.product_images i on i.product_id = p.id
where p.sku like 'A9-%'
order by p.sort_order;
