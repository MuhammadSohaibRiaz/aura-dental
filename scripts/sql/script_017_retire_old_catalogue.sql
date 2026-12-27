-- =============================================================================
-- script_017_retire_old_catalogue.sql
-- Number:       017
-- Title:        Hide the 24 old products and 2 kits, delete the "coupland" test
-- Purpose:      * Unpublishes (does NOT delete) 24 products and 2 kits. Turn them
--                 back on any time in the admin: Products → Published.
--               * Permanently deletes only the test product "coupland" (SKU COakr)
--                 with its option, bulk prices and deal price. "Coupland Elevator"
--                 (coupland-elevator) is kept, hidden.
--               * Sends the old product addresses to /instruments with temporary
--                 (307) redirects. A redirect is ignored as soon as its product is
--                 published again.
--               * Replaces the text of the 7 categories that hold new products,
--                 because the old text named the hidden products.
--               Backup: backups/2026-12-27-before-popular-products/
-- Depends on:   016
-- Re-runnable:  no; a second run stops with a message and changes nothing, so it
--               can never hide products you have published again.
--
-- ROLLBACK (the coupland test product is only in the backup folder):
--   update public.products set is_published = true where slug in (<list below>);
--   update public.kits set is_published = true
--     where slug in ('basic-extraction-kit', 'periodontal-curette-kit');
--   delete from public.redirects where status_code = 307;
--   delete from public._schema_scripts where number = 17;
--   (old category texts: categories.json in the backup folder)
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 16) then
    raise exception 'script_017 requires script_016 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 17) then
    raise exception 'script_017 was already applied; nothing was changed';
  end if;
end;
$$;

create temporary table _old (slug text primary key) on commit drop;
insert into _old (slug) values
  ('barnhart-curette-5-6'),
  ('bein-root-elevator-fig-1b'),
  ('castroviejo-needle-holder-14-cm'),
  ('columbia-curette-13-14'),
  ('columbia-curette-2r-2l'),
  ('columbia-curette-4r-4l'),
  ('coupland-elevator'),
  ('debonding-plier'),
  ('extraction-forceps-fig-1-upper-incisors-canines'),
  ('extraction-forceps-fig-17-upper-molars-right'),
  ('extraction-forceps-fig-18-upper-molars-left'),
  ('extraction-forceps-fig-4-lower-incisors-canines'),
  ('flohr-elevator-fig-1f'),
  ('hard-wire-cutter'),
  ('impression-tray-set-mesh-8-pcs'),
  ('impression-tray-set-perforated-8-pcs'),
  ('impression-tray-set-solid-8-pcs'),
  ('impression-tray-set-solid-partial-10-pcs'),
  ('mathieu-needle-holder-14-cm'),
  ('mayo-hegar-needle-holder'),
  ('olsen-hegar-needle-holder-14-cm'),
  ('posterior-band-remover-plier-long'),
  ('seldin-elevator-fig-2s'),
  ('tweed-loop-forming-plier');

update public.products set is_published = false, is_featured = false
where slug in (select slug from _old);

update public.kits set is_published = false, is_featured = false
where slug in ('basic-extraction-kit', 'periodontal-curette-kit');

-- Slug AND SKU must match, so nothing else can be deleted.
delete from public.products where slug = 'coupland' and sku = 'COakr';

insert into public.redirects (from_path, to_path, status_code)
select '/product/' || slug, '/instruments', 307 from _old
union all
select '/product/coupland', '/instruments', 307
on conflict (from_path) do nothing;

-- Leftovers of an automated test pointed at a category that is now empty.
update public.redirects set to_path = '/instruments'
where from_path like '/product/e2e-test-instrument-%';

create temporary table _copy (
  slug text primary key, intro text, buying_guide text, faqs jsonb
) on commit drop;
insert into _copy (slug, intro, buying_guide, faqs) values
  ('mirrors',
   $t$Mouth mirror handles for clinics, students and dental schools. Handles and mirror heads are separate parts, so the handle can stay in use when a scratched mirror head is replaced.

Check each product page for what is included. If you need a mirror head or another handle, send us a photo on WhatsApp.$t$,
   $t$Check that the thread on the handle matches your mirror heads before you order in quantity. If you are not sure, send us a photo of the heads you use now.$t$,
   $t$[{"question":"Is the mirror head included with the handle?","answer":"The product page says what is included. The Mirror Handle is sold as a handle only, without the mirror head."},{"question":"Can I order in bulk?","answer":"Yes. Send the quantities on WhatsApp, or see our Wholesale page for clinic and bulk orders."}]$t$::jsonb),
  ('probes-explorers',
   $t$Probes for examining tooth surfaces. Most clinics keep several for each chair, so that one is ready while others are being sterilised.

If you use a particular probe shape that is not listed here, send us its name, code or a photo on WhatsApp.$t$,
   $t$Look at the shape of the tip, whether the instrument is single or double-ended, and the grip. Check that the tip is fine and even, and plan enough probes for each chair to allow for sterilising time.$t$,
   $t$[{"question":"Can I order a probe that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."},{"question":"Can I order in bulk?","answer":"Yes. Send the quantities on WhatsApp, or see our Wholesale page for clinic and bulk orders."}]$t$::jsonb),
  ('amalgam-instruments',
   $t$Hand instruments for smoothing, shaping and finishing filling material.

If you need another tip shape or size, send us its name, code or a photo on WhatsApp.$t$,
   $t$Choose the tip by the surface you work on. A double-ended instrument gives you two tip sizes in one handle. Check that the tips are smooth and free of marks, because marks can transfer to the filling surface.$t$,
   $t$[{"question":"What is a ball burnisher used for?","answer":"It has a smooth, round tip and is used for smoothing and shaping filling material."},{"question":"Can I order an instrument that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('orthodontic-pliers-instruments',
   $t$Hand instruments for orthodontic work, for specialist practices and general dentists who offer orthodontics.

Names for pliers can differ between makers. If you are matching a plier you already use, send us a photo of the tips on WhatsApp.$t$,
   $t$Choose pliers by the shape of the tips and the job they are designed for, not by name alone. Check that the joint moves smoothly without play and that the tips meet accurately. Use each plier only for the wire sizes it is designed for.$t$,
   $t$[{"question":"What is a Weingart plier used for?","answer":"It has slim, curved, serrated tips and is used for placing and removing archwires."},{"question":"Can I order an orthodontic instrument that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('surgical-scissors',
   $t$Fine-pointed scissors with straight or curved blades.

Handle colour is a matter of preference. Where another handle colour is available, the product page says so.$t$,
   $t$Choose straight or curved blades to suit the access you need. Many clinics keep separate scissors for tissue and for sutures, so the fine blades stay sharp for longer. Check that the blades close smoothly along their full length.$t$,
   $t$[{"question":"Does the gold colour on the handles mean a different blade?","answer":"No. The gold handle is only a colour. Silver handles are available on request."},{"question":"Should I choose straight or curved blades?","answer":"Curved blades can help with access in the mouth. Straight blades suit straight cuts. Many clinics keep both."}]$t$::jsonb),
  ('tissue-dressing-forceps',
   $t$Tweezers and gripping instruments for everyday dental work. They are used often, so clinics usually keep one for each examination set.

If you need another pattern, send us its name, code or a photo on WhatsApp.$t$,
   $t$Look at the angle of the tips, the serrations and the grip. Check that the tips line up and close evenly. Plan enough for each chair to allow for sterilising time.$t$,
   $t$[{"question":"What are dental tweezers used for?","answer":"For picking up and placing cotton, gauze and small items."},{"question":"Can I order a pattern that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('needle-holders',
   $t$Needle holders grip the suture needle while you work. The handle and lock differ between patterns, so choose the one that suits how you hold the instrument.

If you use another pattern, send us its name, code or a photo on WhatsApp.$t$,
   $t$Check that the jaws close evenly, that the lock engages and releases cleanly, and that the needle is held firmly without turning.$t$,
   $t$[{"question":"How does the lock on a Mathieu needle holder work?","answer":"It has a ratchet lock that works by squeezing the handles."},{"question":"Can I order a pattern that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb);

update public.categories c
set intro = n.intro, buying_guide = n.buying_guide, faqs = n.faqs
from _copy n
where c.slug = n.slug;

do $$
begin
  if (select count(*) from public.products where slug in (select slug from _old) and not is_published) <> 24 then
    raise exception 'Expected 24 hidden products';
  end if;
  if exists (select 1 from public.kits where is_published
             and slug in ('basic-extraction-kit', 'periodontal-curette-kit')) then
    raise exception 'The old kits are still published';
  end if;
  if exists (select 1 from public.products where slug = 'coupland') then
    raise exception 'The coupland test product was not deleted (was it edited?)';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (17, 'script_017_retire_old_catalogue');

commit;

-- Expect 9 rows: exactly the new products are public.
select name, price, stock from public.products where is_published order by sort_order, name;
