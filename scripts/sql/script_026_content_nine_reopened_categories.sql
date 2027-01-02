-- =============================================================================
-- script_026_content_nine_reopened_categories.sql
-- Number:       026
-- Title:        New texts for the 9 categories that have products again
-- Purpose:      The old texts described hidden products, old codes and an old
--               kit, so they are replaced. Three names promised products that are
--               not sold here now and are shortened:
--                 Periosteal Elevators & Raspatories  -> Periosteal Elevators
--                 Retractors & Cheek Retractors       -> Retractors & Speculums
--                 Lab Instruments (Wax, Plaster ...)  -> Lab Instruments
--               The pages stop redirecting to /instruments by themselves; any
--               stored redirect for the 9 addresses is removed as well.
--               Also updates the first text of "Surgical & Gum Scissors", which
--               now has bandage scissors too.
-- Depends on:   025
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   Old texts: categories.json in backups/2026-12-27-before-popular-products
--   (scissors: script_017)
--   delete from public._schema_scripts where number = 26;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 25) then
    raise exception 'script_026 requires script_025 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 26) then
    raise exception 'script_026 was already applied; nothing was changed';
  end if;
end;
$$;

create temporary table _copy (
  slug text primary key, name text, meta_description text, intro text, buying_guide text, faqs jsonb
) on commit drop;
insert into _copy values
  ('extraction-forceps', 'Extraction Forceps',
   $t$Root extraction forceps for upper and lower roots, with prices in ringgit. Stock held in Malaysia, free delivery, and easy ordering on WhatsApp.$t$,
   $t$Forceps for taking out teeth and broken roots. Root forceps have fine, angled tips that reach what a wider pair cannot hold.

Forceps are also sold as complete sets for adults and children; see Sets & Kits. If you need one particular pattern, send us its figure number or a photo on WhatsApp.$t$,
   $t$Start with where you will use them: upper and lower forceps are shaped differently. Check that the tips meet evenly when closed and that the joint moves smoothly, without side play.$t$,
   $t$[{"question":"Are the root forceps sold as a pair?","answer":"No. The price is for one. Choose upper or lower on the product page."},{"question":"Do you sell forceps as a set?","answer":"Yes. The adult and child forceps sets are on the Sets & Kits page."}]$t$::jsonb),
  ('periosteal-elevators', 'Periosteal Elevators',
   $t$Periosteal elevators for lifting gum tissue from the bone, with prices in ringgit. Stock held in Malaysia, free delivery, easy WhatsApp ordering.$t$,
   $t$Periosteal elevators are used in oral surgery to lift gum tissue from the bone.

If you use another pattern, send us its name, code or a photo on WhatsApp.$t$,
   $t$Look at the shape and width of each end. A double-ended elevator gives you two shapes in one instrument. Check that the edges are even and free of nicks.$t$,
   $t$[{"question":"What is a periosteal elevator used for?","answer":"For lifting gum tissue from the bone during oral surgery."},{"question":"Can I order a pattern that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('retractors', 'Retractors & Speculums',
   $t$Instruments for holding tissue open while you work, with prices in ringgit. Stock held in Malaysia, free delivery and easy ordering on WhatsApp.$t$,
   $t$Instruments that hold tissue open so you can see and reach the working area.

If you need a particular retractor, send us its name, code or a photo on WhatsApp and we will check availability and price.$t$,
   $t$Check that the edges are smooth, that the instrument opens evenly, and that it stays open without being held.$t$,
   $t$[{"question":"How does the nasal speculum stay open?","answer":"It has a screw that holds it open at the width you set."},{"question":"Can I order a retractor that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('scalpel-handles', 'Scalpel Handles',
   $t$Scalpel handles for surgical blades, with prices in ringgit. Blades are not included. Stock held in Malaysia, free delivery, order on WhatsApp.$t$,
   $t$Reusable handles for disposable scalpel blades. The handle number tells you which blades fit.

Blades are not included. If you use another handle number, ask us on WhatsApp.$t$,
   $t$Choose the handle number that matches the blades you already use. Check that the blade sits firmly on the handle before you start.$t$,
   $t$[{"question":"Are blades included?","answer":"No. The handle is sold on its own."},{"question":"Can I order another handle number?","answer":"Send us the handle number or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('matrix-retainers', 'Matrix Retainers',
   $t$Siqveland matrix retainers in narrow and wide, with prices in ringgit. Stock held in Malaysia, free delivery, and easy ordering on WhatsApp.$t$,
   $t$A matrix retainer holds a matrix band around the tooth during a filling.

If you use another type of retainer, send us its name, code or a photo on WhatsApp.$t$,
   $t$Choose the width that matches the bands you use. Check that the screw turns smoothly and that the band is held firmly.$t$,
   $t$[{"question":"Is the price for one retainer?","answer":"Yes. The price is for one. Choose narrow or wide on the product page."},{"question":"Can I order a retainer that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('impression-trays', 'Impression Trays',
   $t$Perforated stainless-steel impression trays, upper and lower, as a set of 8 with a price in ringgit. Stock held in Malaysia, order on WhatsApp.$t$,
   $t$Reusable stainless-steel trays for taking dental impressions. The holes in a perforated tray help to hold the impression material in place.

If you need another style or a single size, ask us on WhatsApp.$t$,
   $t$Choose a tray that leaves room for an even layer of impression material all round. Keep every size ready, and clean the holes straight after use, before the material dries hard.$t$,
   $t$[{"question":"Which sizes are in the set of 8?","answer":"Upper and lower trays in S, M, L and XL."},{"question":"Do you sell single trays?","answer":"The website lists the set. Tell us the size you need on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('instrument-trays', 'Instrument Trays',
   $t$Small metal ware for the dental tray, such as medicine cups, with prices in ringgit. Stock held in Malaysia, free delivery, order on WhatsApp.$t$,
   $t$Metal ware that keeps medicine, liquids and small items in order at the chair.

If you need a tray of a certain size, send us the measurements or a photo on WhatsApp.$t$,
   $t$Check the size against your tray and your steriliser before you order in quantity, and plan enough pieces for each chair.$t$,
   $t$[{"question":"Is the price for one medicine cup?","answer":"Yes. The price is for 1 cup."},{"question":"Do you supply instrument trays?","answer":"Send us the size you need or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('restorative-filling-instruments', 'Restorative & Filling Instruments',
   $t$Instruments for placing and shaping composite fillings, with prices in ringgit. Stock held in Malaysia, free delivery, easy WhatsApp ordering.$t$,
   $t$Hand instruments for placing and shaping filling material.

If you need one instrument only, or another tip shape, send us its name, code or a photo on WhatsApp.$t$,
   $t$Match the tips to the way you work: flat tips for placing and shaping, round tips for pressing and smoothing. Check that the tips are smooth, because marks can transfer to the filling.$t$,
   $t$[{"question":"How many instruments are in the composite filling set?","answer":"6 double-ended instruments."},{"question":"Can I order an instrument that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb),
  ('lab-instruments', 'Lab Instruments',
   $t$Hand instruments for dental laboratories and plaster models, with prices in ringgit. Stock held in Malaysia, free delivery, order on WhatsApp.$t$,
   $t$Hand instruments for dental laboratories and for work on plaster models.

Labs and dental schools can send us a full list on WhatsApp for a quote.$t$,
   $t$Check that the jaws meet evenly and that the spring opens the handles smoothly. Clean plaster off the joint after use so it does not set there.$t$,
   $t$[{"question":"What is the plaster cutter for?","answer":"For cutting plaster models."},{"question":"Do you supply dental schools and laboratories?","answer":"Yes. Send your list and quantities on WhatsApp, or see the Wholesale page for bulk orders."}]$t$::jsonb);

update public.categories c
set name = n.name, meta_description = n.meta_description, intro = n.intro,
    buying_guide = n.buying_guide, faqs = n.faqs, is_published = true
from _copy n
where c.slug = n.slug;

update public.categories
set intro = replace(intro, 'Fine-pointed scissors with straight or curved blades.',
  'Fine-pointed scissors with straight or curved blades, and strong scissors for bandages and dressings.')
where slug = 'surgical-scissors';

delete from public.redirects
where from_path in (select '/instruments/' || slug from _copy);

do $$
begin
  if (select count(*) from public.categories c join _copy n on n.slug = c.slug
      where c.is_published and c.intro = n.intro) <> 9 then
    raise exception 'Expected 9 categories to be updated';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (26, 'script_026_content_nine_reopened_categories');

commit;

-- Expect 9 rows, all is_published = true and products = 1.
select c.name, c.is_published,
       (select count(*) from public.products p where p.category_id = c.id and p.is_published) as products
from public.categories c
where c.slug in ('extraction-forceps', 'periosteal-elevators', 'retractors', 'scalpel-handles',
  'matrix-retainers', 'impression-trays', 'instrument-trays', 'restorative-filling-instruments',
  'lab-instruments')
order by c.sort_order;
