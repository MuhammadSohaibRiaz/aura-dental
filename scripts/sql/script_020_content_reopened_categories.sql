-- =============================================================================
-- script_020_content_reopened_categories.sql
-- Number:       020
-- Title:        New texts for "Implantology Instruments" and "Elevators & Luxators"
-- Purpose:      Both categories have products again. Their old texts described
--               hidden products and an old kit, so they are replaced here. The
--               pages stop redirecting to /instruments by themselves; any
--               stored redirect for the two addresses is removed as well.
-- Depends on:   019
-- Re-runnable:  no. A second run is refused, so later admin edits stay safe.
--
-- ROLLBACK:
--   Old texts: categories.json in backups/2026-12-27-before-popular-products
--   delete from public._schema_scripts where number = 20;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 19) then
    raise exception 'script_020 requires script_019 to be applied first';
  end if;
  if exists (select 1 from public._schema_scripts where number = 20) then
    raise exception 'script_020 was already applied; nothing was changed';
  end if;
end;
$$;

create temporary table _copy (
  slug text primary key, meta_description text, intro text, buying_guide text, faqs jsonb
) on commit drop;
insert into _copy values
  ('implant-surgical-instruments',
   $t$Implant torque wrenches and implant drivers with prices. Stock held in Malaysia. Tell us your implant system on WhatsApp and we check the fit first.$t$,
   $t$Torque wrenches and drivers for implant work, sold singly.

Parts have to match the implant system you use. Tell us the system, and the driver size if you know it, on WhatsApp so we can check the fit before you order.$t$,
   $t$Start with your implant system, then choose the torque range and the type of wrench or driver. Drivers are not included with the torque wrench, so order them separately if you need them.$t$,
   $t$[{"question":"Will the wrench or driver fit my implant system?","answer":"Tell us your implant system on WhatsApp before you order and we will check the fit for you."},{"question":"Are drivers included with the torque wrench?","answer":"No. The torque wrench is sold singly and drivers are not included."}]$t$::jsonb),
  ('elevators-luxators',
   $t$Root elevators with a serrated tip and a short, wide handle, sold singly with prices. Stock held in Malaysia; tell us the tip size on WhatsApp.$t$,
   $t$Elevators are used to loosen teeth and roots, often alongside extraction forceps.

If you use another pattern, send us its name, code or a photo on WhatsApp.$t$,
   $t$Choose the tip size first, then check that the handle gives a secure grip. Store elevators so the tips do not knock against other instruments.$t$,
   $t$[{"question":"Are the root elevators sold as a set?","answer":"No. They are sold singly. Tell us the tip size you need on WhatsApp."},{"question":"Can I order an elevator that isn't on the website?","answer":"Send us its name, code or a photo on WhatsApp and we will check availability and price."}]$t$::jsonb);

update public.categories c
set meta_description = n.meta_description, intro = n.intro, buying_guide = n.buying_guide,
    faqs = n.faqs, is_published = true
from _copy n
where c.slug = n.slug;

delete from public.redirects
where from_path in ('/instruments/implant-surgical-instruments', '/instruments/elevators-luxators');

do $$
begin
  if (select count(*) from public.categories c join _copy n on n.slug = c.slug
      where c.is_published and c.intro = n.intro) <> 2 then
    raise exception 'Expected 2 categories to be updated';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (20, 'script_020_content_reopened_categories');

commit;

-- Expect 2 rows, each with products = 2 or 1.
select c.name, c.is_published,
       (select count(*) from public.products p where p.category_id = c.id and p.is_published) as products
from public.categories c
where c.slug in ('implant-surgical-instruments', 'elevators-luxators')
order by products desc;
