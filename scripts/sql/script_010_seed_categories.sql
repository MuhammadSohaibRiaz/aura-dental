-- =============================================================================
-- script_010_seed_categories.sql
-- Number:       010
-- Title:        Seed: instrument categories
-- Purpose:      Top-level categories, revised from the brief's starting list
--               to match the sections of the Aura9 PDF catalogue (Phase 2).
--               Intros, buying guides and FAQs are written in Phase 6.
--               Inserts only; existing rows (matched by slug) are never touched.
-- Depends on:   009
-- Re-runnable:  yes (on conflict do nothing)
--
-- ROLLBACK (only if no products reference these categories yet):
--   delete from public.categories where slug in (<slugs below>);
--   delete from public._schema_scripts where number = 10;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 9) then
    raise exception 'script_010 requires script_009 to be applied first';
  end if;
end;
$$;

insert into public.categories (slug, name, sort_order, is_published)
values
  ('extraction-forceps',             'Extraction Forceps',                            10, true),
  ('elevators-luxators',             'Elevators & Luxators',                          20, true),
  ('periosteal-elevators',           'Periosteal Elevators & Raspatories',            30, true),
  ('bone-surgery-instruments',       'Bone Rongeurs, Chisels & Files',                40, true),
  ('implant-surgical-instruments',   'Implantology Instruments',                      50, true),
  ('scalers-curettes',               'Scalers & Curettes',                            60, true),
  ('probes-explorers',               'Probes & Explorers',                            70, true),
  ('mirrors',                        'Mouth Mirrors & Handles',                       80, true),
  ('restorative-filling-instruments','Restorative & Filling Instruments',             90, true),
  ('amalgam-instruments',            'Amalgam Carvers & Instruments',                100, true),
  ('excavators-cavity-preparation',  'Excavators & Cavity Preparation',              110, true),
  ('cement-spatulas',                'Cement Spatulas',                              120, true),
  ('orthodontic-pliers-instruments', 'Orthodontic Pliers & Instruments',             130, true),
  ('crown-prosthetic-instruments',   'Crown & Prosthetic Instruments',               140, true),
  ('needle-holders',                 'Needle Holders',                               150, true),
  ('surgical-scissors',              'Surgical & Gum Scissors',                      160, true),
  ('tissue-dressing-forceps',        'Tissue, Dressing & Haemostatic Forceps',       170, true),
  ('retractors',                     'Retractors & Cheek Retractors',                180, true),
  ('scalpel-handles',                'Scalpel Handles',                              190, true),
  ('rubber-dam-instruments',         'Rubber Dam Clamps & Instruments',              200, true),
  ('matrix-retainers',               'Matrix Retainers',                             210, true),
  ('impression-trays',               'Impression Trays',                             220, true),
  ('instrument-trays',               'Instrument Trays',                             230, true),
  ('dental-syringes',                'Dental Syringes & Chip Blowers',               240, true),
  ('lab-instruments',                'Lab Instruments (Wax, Plaster & Articulators)', 250, true)
on conflict do nothing;

-- Verification
do $$
declare
  n int;
begin
  select count(*) into n from public.categories where parent_id is null;
  if n < 25 then
    raise exception 'Expected at least 25 top-level categories, found %', n;
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (10, 'script_010_seed_categories')
on conflict do nothing;

commit;

select sort_order, slug, name, is_published from public.categories where parent_id is null order by sort_order;
