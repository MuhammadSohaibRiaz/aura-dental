-- =============================================================================
-- script_011_seed_products_and_kits.sql
-- Number:       011
-- Title:        Seed: 24 starter products (6 categories x 4) + 2 kits
-- Purpose:      Realistic starter catalogue taken from the Aura9 PDF catalogue
--               (codes, figure numbers, patterns). source_ref holds the page
--               number printed on the catalogue page (PDF page = printed + 2).
--               * Prices are NULL on purpose -> shown as "Request quote".
--                 TODO(owner): set prices and stock in the admin portal.
--               * No images -> category placeholder is shown.
--               * Copy is original; no certification or steel-grade claims,
--                 except "18/8 stainless steel" on impression trays, which the
--                 catalogue states (TODO(owner): confirm).
--               Inserts only; existing rows (by slug/sku) are never touched.
-- Depends on:   010
-- Re-runnable:  yes (on conflict do nothing)
--
-- ROLLBACK (removes only these seeded rows):
--   delete from public.kits where slug in ('basic-extraction-kit', 'periodontal-curette-kit');
--   delete from public.products where source_ref like 'seed:%';
--   delete from public._schema_scripts where number = 11;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 10) then
    raise exception 'script_011 requires script_010 to be applied first';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
with care as (
  select $care$Rinse straight after use to remove blood and debris, then clean with a neutral instrument detergent and a soft brush. Never use steel wool or caustic cleaners. Dry thoroughly before wrapping or storage, as trapped moisture causes staining. Do not leave instruments in cold sterilising solutions for long periods, and avoid prolonged contact with iodine, phenol or acidic solutions. When autoclaving, check your water quality (iron, calcium or copper can stain stainless steel) and do not process alongside chrome-plated instruments.$care$ as txt
),
v (slug, sku, name, short_name, pattern, cat, size, material, short_description, description, uses, features, synonyms, related_slugs, is_featured, sort_order, source_ref) as (
values
-- ===================== Extraction forceps (catalogue pp. 2-3) =====================
(
  'extraction-forceps-fig-1-upper-incisors-canines', '786-101',
  'Extraction Forceps Fig. 1, Upper Incisors & Canines (English Pattern)', 'Forceps Fig. 1', 'Fig. 1',
  'extraction-forceps', null, null,
  'English-pattern upper anterior forceps with straight beaks for maxillary incisors and canines.',
  $d$The Fig. 1 is the classic English-pattern forceps for the upper anterior teeth. Its handles and beaks run in a straight line, so the instrument sits naturally in the hand when you approach maxillary incisors and canines from the front. The beaks are shaped to follow the rounded, single-rooted form of these teeth, giving a broad contact area on the root surface rather than a point grip on the crown. English-pattern forceps are used with the hinge running vertically, so the clinician holds them in a firm palm grip that suits controlled rotational movements. Stamped with the Aura9 mark and catalogue number 786-101, the Fig. 1 is a sensible first forceps for any new clinic set or student kit, and pairs naturally with the Fig. 4 for the lower anterior region.$d$,
  array['Extraction of maxillary central and lateral incisors', 'Extraction of maxillary canines', 'Upper anterior roots with sufficient crown remaining'],
  array['English pattern (vertical hinge)', 'Straight handles in line with beaks', 'Beaks shaped for single-rooted upper anterior teeth', 'Stainless steel, Aura9 mark'],
  array['fig 1 forceps', 'upper anterior forceps', 'upper incisor forceps', 'upper canine forceps', 'english pattern forceps', '786-101'],
  array['extraction-forceps-fig-4-lower-incisors-canines', 'coupland-elevator'],
  true, 10, 'seed: catalogue page 2'
),
(
  'extraction-forceps-fig-4-lower-incisors-canines', '786-104',
  'Extraction Forceps Fig. 4, Lower Incisors & Canines (English Pattern)', 'Forceps Fig. 4', 'Fig. 4',
  'extraction-forceps', null, null,
  'English-pattern lower anterior forceps with narrow beaks angled for mandibular incisors and canines.',
  $d$The Fig. 4 is designed for the lower anterior teeth, where roots are narrow, closely spaced and often crowded. Its beaks are slim and angled to the handles so that the jaws can be seated along the long axis of a mandibular incisor or canine while your hand stays clear of the patient's lower lip and chin. Because lower anterior roots are flattened from side to side, the narrow beak profile helps the instrument engage the root without disturbing the neighbouring teeth. Like all English-pattern forceps, the Fig. 4 is used with the hinge vertical, giving a firm, upright grip from the front or side of the chair. Catalogue number 786-104 and stamped with the Aura9 mark, it completes the anterior pair with the Fig. 1 and is commonly included in basic extraction sets for general practice.$d$,
  array['Extraction of mandibular incisors', 'Extraction of mandibular canines', 'Lower anterior roots in crowded arches'],
  array['English pattern (vertical hinge)', 'Narrow beaks for flattened lower anterior roots', 'Beaks angled to the handles for lower arch access', 'Stainless steel, Aura9 mark'],
  array['fig 4 forceps', 'lower anterior forceps', 'lower incisor forceps', 'lower canine forceps', '786-104'],
  array['extraction-forceps-fig-1-upper-incisors-canines', 'bein-root-elevator-fig-1b'],
  false, 20, 'seed: catalogue page 2'
),
(
  'extraction-forceps-fig-17-upper-molars-right', '786-108',
  'Extraction Forceps Fig. 17, Upper Molars, Right (English Pattern)', 'Forceps Fig. 17', 'Fig. 17',
  'extraction-forceps', null, null,
  'English-pattern forceps for right maxillary first and second molars, with a pointed buccal beak.',
  $d$Upper molars have two buccal roots and one palatal root, and the Fig. 17 is shaped around that anatomy for the right side of the maxilla. One beak is pointed to sit in the buccal furcation between the mesiobuccal and distobuccal roots, while the opposite rounded beak cups the single palatal root. The handles are offset from the beaks so you can reach the posterior maxilla without the instrument pressing on the lower lip. Because the pointed beak must always face the cheek, upper molar forceps are made in matched right and left versions; this is the right-side instrument, catalogue number 786-108, and the Fig. 18 is its left-side partner. Stamped with the Aura9 mark, it is a core instrument for oral surgery trays and fully equipped general practice extraction sets.$d$,
  array['Extraction of right maxillary first and second molars'],
  array['English pattern (vertical hinge)', 'Pointed buccal beak for the furcation', 'Rounded palatal beak', 'Right-side version; pair with Fig. 18', 'Stainless steel, Aura9 mark'],
  array['fig 17 forceps', 'upper molar forceps right', 'maxillary molar forceps', '786-108'],
  array['extraction-forceps-fig-18-upper-molars-left', 'coupland-elevator'],
  false, 30, 'seed: catalogue page 3'
),
(
  'extraction-forceps-fig-18-upper-molars-left', '786-109',
  'Extraction Forceps Fig. 18, Upper Molars, Left (English Pattern)', 'Forceps Fig. 18', 'Fig. 18',
  'extraction-forceps', null, null,
  'English-pattern forceps for left maxillary first and second molars, the partner to Fig. 17.',
  $d$The Fig. 18 is the left-side counterpart to the Fig. 17 and is one of the most searched-for forceps patterns. Its pointed beak is designed to engage the buccal furcation of a left upper molar, between the two buccal roots, while the rounded beak seats over the palatal root. This gives a secure, three-root grip that helps the clinician apply controlled buccal and palatal movements. The offset handle lets you work in the posterior maxilla with a clear view and without the hinge crowding the corner of the mouth. Supplied under catalogue number 786-109 and stamped with the Aura9 mark, the Fig. 18 is usually bought together with the Fig. 17 so that both sides of the upper arch are covered in the same extraction set.$d$,
  array['Extraction of left maxillary first and second molars'],
  array['English pattern (vertical hinge)', 'Pointed buccal beak for the furcation', 'Rounded palatal beak', 'Left-side version; pair with Fig. 17', 'Stainless steel, Aura9 mark'],
  array['fig 18 forceps', 'fig 18l forceps', 'upper molar forceps left', 'maxillary molar forceps', '786-109'],
  array['extraction-forceps-fig-17-upper-molars-right', 'coupland-elevator'],
  true, 40, 'seed: catalogue page 3'
),
-- ===================== Elevators (catalogue pp. 22, 26) =====================
(
  'coupland-elevator', '786-302/304',
  'Coupland Elevator (Chisel), No. 1, 2 & 3', 'Coupland Elevator', 'Coupland 1C / 2C / 3C',
  'elevators-luxators', null, null,
  'Straight, chisel-ended Coupland elevators in three blade widths for luxating teeth and roots.',
  $d$Coupland elevators are straight, gouge-shaped instruments used to sever the periodontal ligament and loosen a tooth or root before forceps are applied. The concave blade is pushed into the space between root and bone, and a gentle rotating action expands the socket. Coupland elevators come in graduated widths so you can start with a narrow blade and move up as space opens: No. 1 (Fig. 1C) is the narrowest, No. 2 (Fig. 2C) is the everyday size and No. 3 (Fig. 3C) is the widest for larger roots. The handle is a full palm grip for control and tactile feedback. Choose the width you need from the options above; each is stamped with the Aura9 mark and its own catalogue number. Many clinicians keep all three sizes in an extraction set.$d$,
  array['Luxating teeth before forceps extraction', 'Elevating roots and retained root fragments', 'Sectioned multi-rooted teeth'],
  array['Three blade widths: No. 1, No. 2, No. 3', 'Concave chisel blade', 'Straight shank', 'Palm-grip handle', 'Stainless steel, Aura9 mark'],
  array['coupland', 'coupland chisel', 'dental elevator', 'straight elevator', 'luxator', '786-302', '786-303', '786-304'],
  array['bein-root-elevator-fig-1b', 'seldin-elevator-fig-2s'],
  true, 10, 'seed: catalogue page 26'
),
(
  'bein-root-elevator-fig-1b', '786-239',
  'Bein Root Elevator Fig. 1B', 'Bein Elevator 1B', 'Bein Fig. 1B',
  'elevators-luxators', null, null,
  'Straight Bein root elevator with a fine, concave tip for loosening single roots.',
  $d$The Bein elevator is a straight elevator with a slender, slightly concave tip that tapers to a fine working end. It is designed to slip into the narrow space between a root and the socket wall, where it can be used with a controlled wedging and rotating motion to loosen the root. The fine tip makes it a useful instrument for single-rooted teeth and for retained roots where a wider Coupland blade would not fit. Fig. 1B is the slimmer pattern in the Bein range. Its handle is shaped for a firm palm grip, so the clinician can apply force steadily with the index finger guarding along the shank. Supplied under catalogue number 786-239 and stamped with the Aura9 mark, it sits well alongside Coupland elevators in a general extraction set.$d$,
  array['Loosening single-rooted teeth', 'Elevating retained roots', 'Initial luxation in narrow spaces'],
  array['Straight Bein pattern', 'Fine, concave tapered tip', 'Palm-grip handle', 'Stainless steel, Aura9 mark'],
  array['bein elevator', 'bein 1b', 'root elevator', 'straight elevator', '786-239'],
  array['coupland-elevator', 'flohr-elevator-fig-1f'],
  false, 20, 'seed: catalogue page 22'
),
(
  'seldin-elevator-fig-2s', '786-249',
  'Seldin Elevator Fig. 2S', 'Seldin Elevator 2S', 'Seldin Fig. 2S',
  'elevators-luxators', null, null,
  'Seldin-pattern elevator with a broad, flat blade for luxating and elevating teeth.',
  $d$Seldin elevators have a wider, flatter blade than a Bein or Coupland, giving a broad bearing surface that spreads force along the root. The Fig. 2S is used to luxate teeth and to elevate roots once the periodontal ligament has been initially separated. Its blade profile makes it a good choice for lower teeth and for roots with a flat surface where a larger contact area gives better control. The handle is a full palm grip, and the straight shank allows force to be transmitted along the long axis of the instrument with the opposite hand supporting the jaw. Catalogue number 786-249, stamped with the Aura9 mark. Seldin elevators are often used together with Coupland elevators: the Coupland for initial access, the Seldin for elevation.$d$,
  array['Luxating teeth', 'Elevating roots with flat surfaces', 'Lower posterior teeth'],
  array['Seldin pattern', 'Broad, flat blade', 'Straight shank', 'Palm-grip handle', 'Stainless steel, Aura9 mark'],
  array['seldin elevator', 'seldin 2s', 'dental elevator', '786-249'],
  array['coupland-elevator', 'bein-root-elevator-fig-1b'],
  false, 30, 'seed: catalogue page 22'
),
(
  'flohr-elevator-fig-1f', '786-251',
  'Flohr Elevator Fig. 1F', 'Flohr Elevator 1F', 'Flohr Fig. 1F',
  'elevators-luxators', null, null,
  'Flohr-pattern root elevator with a narrow, guarded blade for precise root work.',
  $d$Flohr elevators are root elevators with a narrow, pointed blade designed for precise work around individual roots and root fragments. The Fig. 1F is the straight pattern in the Flohr series. Its slim working end can be guided into a tight space along the root surface, making it useful once a tooth has been sectioned or when a root tip remains after extraction. The tapering blade lets the clinician apply small, controlled movements rather than large leverage, which suits delicate areas close to adjacent teeth. The handle gives a secure palm grip with good tactile feedback through the shank. Catalogue number 786-251, stamped with the Aura9 mark. Many surgeons keep a Flohr elevator on the tray as a finishing instrument alongside wider Coupland and Seldin patterns.$d$,
  array['Elevating root fragments', 'Precise elevation after sectioning', 'Working in tight interdental spaces'],
  array['Flohr pattern', 'Narrow, pointed blade', 'Straight shank', 'Palm-grip handle', 'Stainless steel, Aura9 mark'],
  array['flohr elevator', 'flohr 1f', 'root tip elevator', '786-251'],
  array['bein-root-elevator-fig-1b', 'coupland-elevator'],
  false, 40, 'seed: catalogue page 22'
),
-- ===================== Scalers & curettes (catalogue p. 78) =====================
(
  'columbia-curette-13-14', '786-906',
  'Columbia Universal Curette 13/14', 'Columbia 13/14', 'Columbia 13/14',
  'scalers-curettes', null, null,
  'Double-ended Columbia 13/14 universal curette for subgingival scaling and root planing.',
  $d$The Columbia 13/14 is one of the most widely used universal curettes in periodontal and general practice. It is double-ended, with mirror-image working ends so that both mesial and distal surfaces can be reached by switching ends rather than changing instruments. As a universal curette, each blade has two cutting edges and a rounded toe, which allows it to be adapted around posterior and anterior teeth below the gumline without the sharp point of a sickle scaler. The longer, angled shank of the 13/14 pattern gives good access to posterior root surfaces and furcation entrances. Catalogue number 786-906, stamped with the Aura9 mark. It is often paired with the Columbia 2R/2L and 4R/4L for a complete universal curette set.$d$,
  array['Subgingival calculus removal', 'Root planing', 'Posterior and anterior teeth'],
  array['Universal curette, two cutting edges per blade', 'Rounded toe', 'Double-ended, mirror-image working ends', 'Angled shank for posterior access', 'Stainless steel, Aura9 mark'],
  array['columbia 13/14', 'columbia curette', 'universal curette', 'periodontal curette', 'scaler', '786-906'],
  array['columbia-curette-2r-2l', 'columbia-curette-4r-4l', 'barnhart-curette-5-6'],
  true, 10, 'seed: catalogue page 78'
),
(
  'columbia-curette-2r-2l', '786-904',
  'Columbia Universal Curette 2R/2L', 'Columbia 2R/2L', 'Columbia 2R/2L',
  'scalers-curettes', null, null,
  'Double-ended Columbia 2R/2L universal curette with a shorter shank for anterior and premolar access.',
  $d$The Columbia 2R/2L is a universal curette with right and left working ends on a single handle. Compared with the 13/14, its shank is shorter and less angled, which makes it well suited to anterior teeth and premolars where direct access is possible. Each blade has two cutting edges and a rounded toe so it can be adapted to root surfaces below the gingival margin for calculus removal and root planing. Having both R and L ends on one instrument reduces the number of instrument changes during a quadrant. The handle is designed for a modified pen grasp with a stable fulcrum. Catalogue number 786-904, stamped with the Aura9 mark. Use it with the 13/14 and 4R/4L to cover the full mouth with the Columbia universal series.$d$,
  array['Calculus removal on anterior teeth and premolars', 'Root planing', 'Supragingival and subgingival use'],
  array['Universal curette, two cutting edges per blade', 'Right and left working ends', 'Shorter shank for anterior access', 'Stainless steel, Aura9 mark'],
  array['columbia 2r/2l', 'columbia 2r 2l', 'universal curette', 'anterior curette', '786-904'],
  array['columbia-curette-13-14', 'columbia-curette-4r-4l'],
  false, 20, 'seed: catalogue page 78'
),
(
  'columbia-curette-4r-4l', '786-905',
  'Columbia Universal Curette 4R/4L', 'Columbia 4R/4L', 'Columbia 4R/4L',
  'scalers-curettes', null, null,
  'Double-ended Columbia 4R/4L universal curette for premolar and molar root surfaces.',
  $d$The Columbia 4R/4L sits between the 2R/2L and the 13/14 in the Columbia universal series. Its shank has more angulation than the 2R/2L, which helps the blade reach premolar and molar surfaces while keeping the handle parallel to the tooth for good control. Like other universal curettes, each blade has two cutting edges and a rounded toe, so it can be used on mesial and distal surfaces by changing the working end and adapting the blade below the gingival margin. Many hygienists and periodontists use the 4R/4L as an everyday posterior curette for routine debridement. Catalogue number 786-905, stamped with the Aura9 mark. Together with the 2R/2L and 13/14 it forms a practical three-instrument universal curette set.$d$,
  array['Calculus removal on premolars and molars', 'Root planing', 'Routine periodontal debridement'],
  array['Universal curette, two cutting edges per blade', 'Right and left working ends', 'Angled shank for posterior access', 'Stainless steel, Aura9 mark'],
  array['columbia 4r/4l', 'columbia 4r 4l', 'universal curette', 'posterior curette', '786-905'],
  array['columbia-curette-13-14', 'columbia-curette-2r-2l'],
  false, 30, 'seed: catalogue page 78'
),
(
  'barnhart-curette-5-6', '786-912',
  'Barnhart Curette 5/6', 'Barnhart 5/6', 'Barnhart 5/6',
  'scalers-curettes', null, null,
  'Double-ended Barnhart 5/6 universal curette with a long shank for deeper pockets.',
  $d$Barnhart curettes are universal curettes known for their longer, more angled shanks, which help the blade reach deeper periodontal pockets on posterior teeth. The 5/6 pattern is double-ended with mirror-image working ends, so both mesial and distal surfaces can be instrumented with one instrument. Each blade has two cutting edges and a rounded toe for adapting to the root surface below the gingival margin. The extra shank length is useful where a standard universal curette cannot reach the base of the pocket, while the handle offers a comfortable modified pen grasp. Catalogue number 786-912, stamped with the Aura9 mark. The Barnhart 5/6 is a common addition to a Columbia set for practitioners who regularly treat deeper posterior pockets.$d$,
  array['Deep pocket debridement on posterior teeth', 'Root planing', 'Subgingival calculus removal'],
  array['Universal curette, two cutting edges per blade', 'Long, angled shank', 'Double-ended, mirror-image working ends', 'Stainless steel, Aura9 mark'],
  array['barnhart 5/6', 'barnhart curette', 'universal curette', 'long shank curette', '786-912'],
  array['columbia-curette-13-14', 'columbia-curette-4r-4l'],
  false, 40, 'seed: catalogue page 78'
),
-- ===================== Impression trays (catalogue pp. 96, 99) =====================
(
  'impression-tray-set-perforated-8-pcs', '225-026S',
  'Impression Tray Set, Perforated, English Pattern (8 pcs)', 'Perforated Tray Set (8)', 'Punched type, sizes 0-3',
  'impression-trays', 'Upper and lower, sizes 0, 1, 2, 3', '18/8 stainless steel',
  'Eight perforated (punched) stainless-steel impression trays, upper and lower in four sizes.',
  $d$This set contains eight English-pattern impression trays with punched perforations: an upper and a lower tray in each of sizes 0, 1, 2 and 3. Perforations let impression material flow through the tray walls and lock mechanically as it sets, which helps the impression stay seated in the tray on removal, particularly with alginate. The rigid metal body resists flexing under load better than many single-use plastic trays, and the trays can be cleaned and reused. Each tray has a flat handle for a secure hold while seating. The catalogue lists the trays as made from 18/8 stainless steel and gives tray dimensions for each size, so you can match the set to your typical patient range. Set code 225-026S, stamped with the Aura9 mark.$d$,
  array['Alginate impressions', 'Study model and opposing-arch impressions', 'General dentate impressions'],
  array['8 trays: upper and lower, sizes 0-3', 'Punched perforations for material retention', 'English pattern', 'Reusable stainless-steel trays', 'Aura9 mark'],
  array['perforated impression tray', 'punched impression tray', 'impression tray set', 'metal impression tray', 'stainless steel impression tray', '225-026S'],
  array['impression-tray-set-mesh-8-pcs', 'impression-tray-set-solid-8-pcs'],
  true, 10, 'seed: catalogue page 99'
),
(
  'impression-tray-set-mesh-8-pcs', '225-025S',
  'Impression Tray Set, Mesh Type, English Pattern (8 pcs)', 'Mesh Tray Set (8)', 'Mesh type, sizes 0-3',
  'impression-trays', 'Upper and lower, sizes 0, 1, 2, 3', '18/8 stainless steel',
  'Eight mesh-type stainless-steel impression trays, upper and lower in four sizes.',
  $d$The mesh-type set contains eight English-pattern impression trays, upper and lower in sizes 0, 1, 2 and 3. Instead of punched holes, the tray floor uses a mesh design that gives a large open area for impression material to flow through and grip. This retention style is popular with clinicians who use alginate regularly and want a tray that holds the material firmly without adhesive. The rim and handle are solid for strength, so the tray keeps its shape when loaded and seated. As stainless-steel trays they can be cleaned and reused rather than discarded after each patient. The catalogue lists the trays as made from 18/8 stainless steel and provides size dimensions for selection. Set code 225-025S, stamped with the Aura9 mark.$d$,
  array['Alginate impressions', 'Study model impressions', 'Opposing-arch impressions'],
  array['8 trays: upper and lower, sizes 0-3', 'Mesh floor for material retention', 'Solid rim and handle', 'English pattern', 'Reusable stainless-steel trays', 'Aura9 mark'],
  array['mesh impression tray', 'impression tray set', 'metal impression tray', 'rim lock tray', '225-025S'],
  array['impression-tray-set-perforated-8-pcs', 'impression-tray-set-solid-8-pcs'],
  false, 20, 'seed: catalogue page 99'
),
(
  'impression-tray-set-solid-8-pcs', '225-027S',
  'Impression Tray Set, Solid, English Pattern (8 pcs)', 'Solid Tray Set (8)', 'Solid type, sizes 0-3',
  'impression-trays', 'Upper and lower, sizes 0, 1, 2, 3', '18/8 stainless steel',
  'Eight solid (non-perforated) stainless-steel impression trays, upper and lower in four sizes.',
  $d$This set contains eight English-pattern solid impression trays, upper and lower in sizes 0, 1, 2 and 3. Solid trays have no perforations, so they are typically used with a tray adhesive or with impression materials that are designed to be retained by adhesive rather than by mechanical locking. A solid floor also keeps material from escaping through the tray, which some clinicians prefer for heavier-bodied materials. The trays are rigid, resist distortion when loaded, and can be cleaned and reused. Each tray has a flat handle for a secure hold. The catalogue lists the trays as made from 18/8 stainless steel and gives dimensions for each size to help you choose. Set code 225-027S, stamped with the Aura9 mark.$d$,
  array['Impressions with tray adhesive', 'Heavier-bodied impression materials', 'General dentate impressions'],
  array['8 trays: upper and lower, sizes 0-3', 'Solid floor, no perforations', 'English pattern', 'Reusable stainless-steel trays', 'Aura9 mark'],
  array['solid impression tray', 'non perforated impression tray', 'impression tray set', 'metal impression tray', '225-027S'],
  array['impression-tray-set-perforated-8-pcs', 'impression-tray-set-solid-partial-10-pcs'],
  false, 30, 'seed: catalogue page 99'
),
(
  'impression-tray-set-solid-partial-10-pcs', '225-001WA',
  'Impression Tray Set, Solid Partial (10 pcs)', 'Solid Partial Set (10)', 'U1-U5, L1-L5',
  'impression-trays', 'Upper U1-U5 and lower L1-L5', '18/8 stainless steel',
  'Ten solid partial (sectional) stainless-steel impression trays, upper and lower in five sizes.',
  $d$This set contains ten solid partial impression trays: five upper (U1 to U5) and five lower (L1 to L5). Partial or sectional trays cover only part of the arch, which makes them practical for single-unit or short-span work, for quadrant impressions, and for patients who find a full-arch tray uncomfortable. The solid floor suits use with tray adhesive. Five graduated sizes let you choose a close fit to the section of the arch being recorded. The catalogue gives the length and width of each size in millimetres, so the set can be matched to your usual cases. As stainless-steel trays they are rigid and reusable after cleaning. The catalogue lists them as made from 18/8 stainless steel. Set code 225-001WA, stamped with the Aura9 mark.$d$,
  array['Quadrant and sectional impressions', 'Single-unit and short-span work', 'Patients who cannot tolerate full-arch trays'],
  array['10 trays: upper U1-U5 and lower L1-L5', 'Partial (sectional) design', 'Solid floor for use with adhesive', 'Reusable stainless-steel trays', 'Aura9 mark'],
  array['partial impression tray', 'sectional impression tray', 'quadrant tray', 'impression tray set', '225-001WA'],
  array['impression-tray-set-solid-8-pcs', 'impression-tray-set-perforated-8-pcs'],
  false, 40, 'seed: catalogue page 96'
),
-- ===================== Orthodontic pliers (catalogue p. 107) =====================
(
  'debonding-plier', '786-001',
  'Debonding Plier (Bracket & Adhesive Remover)', 'Debonding Plier', null,
  'orthodontic-pliers-instruments', null, null,
  'Orthodontic plier for lifting brackets and bonding material off the tooth surface, with a replaceable tip.',
  $d$The debonding plier is used at the end of fixed appliance treatment to remove brackets and residual bonding material. Its working ends are wedged between the base of the bracket and the tooth surface, and a squeezing action lifts the bracket away from the enamel. The catalogue describes the plier as having a replaceable tool-steel tip, so the working end can be renewed rather than replacing the whole instrument when it wears. A sprung handle returns the jaws to the open position for quick, repeated use across an arch. The catalogue also notes that its pliers are available in a box-joint version on request. Catalogue number 786-001, stamped with the Aura9 mark. It is a standard instrument on any orthodontic debond tray alongside a posterior band remover.$d$,
  array['Removing brackets at debond', 'Lifting residual bonding material'],
  array['Wedge-shaped working ends', 'Replaceable tool-steel tip (per catalogue)', 'Box-joint version available on request', 'Stainless steel, Aura9 mark'],
  array['debonding plier', 'bracket remover', 'bracket removing plier', 'adhesive remover plier', 'orthodontic plier', '786-001'],
  array['posterior-band-remover-plier-long', 'hard-wire-cutter'],
  false, 10, 'seed: catalogue page 107'
),
(
  'posterior-band-remover-plier-long', '786-002',
  'Posterior Band Remover Plier, Long', 'Band Remover (Long)', null,
  'orthodontic-pliers-instruments', null, null,
  'Long posterior band remover with a padded occlusal tip and carbide-tipped beak for molar bands.',
  $d$The posterior band remover is designed to take off molar bands and bonded attachments at the end of treatment. One beak has a padded tip that rests on the occlusal surface of the molar, protecting it and acting as a fulcrum, while the opposite carbide-tipped beak engages the edge of the band or bracket base. Squeezing the handles levers the band off the tooth in a controlled way. This long version gives extra reach for second molars and for clinicians who prefer more handle leverage; a small version is also listed in the catalogue. The handles are sprung to reopen automatically. Catalogue number 786-002, stamped with the Aura9 mark. It is usually used together with a debonding plier when clearing an arch at debond.$d$,
  array['Removing molar bands', 'Removing bonded molar attachments'],
  array['Padded occlusal tip', 'Carbide-tipped beak', 'Long version for extra reach', 'Stainless steel, Aura9 mark'],
  array['band remover', 'posterior band remover', 'band removing plier', 'molar band remover', '786-002'],
  array['debonding-plier', 'tweed-loop-forming-plier'],
  false, 20, 'seed: catalogue page 107'
),
(
  'tweed-loop-forming-plier', '786-004',
  'Tweed Loop Forming Plier', 'Tweed Loop Plier', null,
  'orthodontic-pliers-instruments', null, null,
  'Three-step carbide-tipped plier for forming loops in archwire up to .022" x .028".',
  $d$The Tweed loop forming plier is used to bend precise, repeatable loops in orthodontic archwires. One beak is stepped in three diameters so that loops of three different sizes can be formed by placing the wire at the matching step, while the opposite beak has a serrated surface that grips the wire without slipping. The catalogue specifies carbide on the stepped tip for durability and a working range of wire up to .022" x .028". Consistent loop size matters when forming closing loops, omega loops and stops, and having the sizes built into the beak makes that easier at the chair or in the lab. Catalogue number 786-004, stamped with the Aura9 mark. A box-joint version is available on request.$d$,
  array['Forming closing loops and omega loops', 'Making stops in archwire', 'Wire bending in the clinic or lab'],
  array['Three-step beak for three loop sizes', 'Carbide stepped tip (per catalogue)', 'Serrated opposing beak', 'Wire up to .022" x .028"', 'Stainless steel, Aura9 mark'],
  array['tweed plier', 'loop forming plier', 'wire bending plier', 'orthodontic plier', '786-004'],
  array['hard-wire-cutter', 'debonding-plier'],
  true, 30, 'seed: catalogue page 107'
),
(
  'hard-wire-cutter', '786-007',
  'Hard Wire Cutter', 'Hard Wire Cutter', null,
  'orthodontic-pliers-instruments', null, null,
  'Orthodontic hard wire cutter with carbide inserts, for wire up to .020".',
  $d$The hard wire cutter is designed for cutting stainless-steel orthodontic wire and other hard wires cleanly at the chair or in the lab. The catalogue specifies carbide inserts in the cutting edges, which hold their sharpness longer than plain steel when cutting hard wire, and a capacity of wire up to .020". A clean cut leaves fewer sharp burrs on the wire end, which helps when trimming archwires and auxiliaries. The handles give strong leverage with a comfortable grip, and the compact head allows the cutter to be used close to the appliance. It should not be used on wire heavier than its rated capacity, as this can damage the cutting edges. Catalogue number 786-007, stamped with the Aura9 mark. A box-joint version is available on request.$d$,
  array['Cutting stainless-steel archwire', 'Trimming auxiliaries in the lab', 'Wire up to .020"'],
  array['Carbide cutting inserts (per catalogue)', 'Capacity: hard wire up to .020"', 'Compact head', 'Stainless steel, Aura9 mark'],
  array['wire cutter', 'hard wire cutter', 'orthodontic cutter', 'distal end cutter', '786-007'],
  array['tweed-loop-forming-plier', 'debonding-plier'],
  false, 40, 'seed: catalogue page 107'
),
-- ===================== Needle holders (catalogue pp. 42-43) =====================
(
  'mayo-hegar-needle-holder', '786-461',
  'Mayo-Hegar Needle Holder', 'Mayo-Hegar', 'Mayo-Hegar',
  'needle-holders', '15 cm, 18 cm, 20 cm', null,
  'General-purpose Mayo-Hegar needle holder with ratchet lock, available in three lengths.',
  $d$The Mayo-Hegar is the standard general-purpose needle holder for oral surgery and soft-tissue suturing. It has short, sturdy jaws that grip the suture needle firmly, ring handles for a secure hold and a ratchet that locks the jaws closed so the needle stays in position while you place the suture. The 15 cm length is the most common choice for intra-oral suturing, while the 18 cm and 20 cm versions give extra reach for posterior areas or for surgeons with larger hands. Choose the length you need from the options above. The catalogue lists the Mayo-Hegar in medium and fine patterns. Catalogue number 786-461, stamped with the Aura9 mark. It is a core instrument for extraction and minor oral surgery trays alongside tissue forceps and suture scissors.$d$,
  array['Intra-oral suturing after extraction', 'Minor oral surgery', 'General soft-tissue suturing'],
  array['Ratchet lock', 'Short, sturdy jaws', 'Ring handles', 'Lengths: 15, 18 and 20 cm', 'Stainless steel, Aura9 mark'],
  array['mayo hegar', 'mayo-hegar needle holder', 'needle holder', 'needle driver', 'suture holder', '786-461'],
  array['olsen-hegar-needle-holder-14-cm', 'mathieu-needle-holder-14-cm'],
  true, 10, 'seed: catalogue page 42'
),
(
  'olsen-hegar-needle-holder-14-cm', '786-463',
  'Olsen-Hegar Needle Holder with Scissors, 14 cm', 'Olsen-Hegar 14 cm', 'Olsen-Hegar',
  'needle-holders', '14 cm', null,
  'Combined needle holder and suture scissors with ratchet lock, 14 cm.',
  $d$The Olsen-Hegar combines a needle holder and a pair of suture scissors in one instrument. The jaws near the tip grip the needle, while a cutting section just behind them trims the suture, so you can place and cut sutures without putting the instrument down. A ratchet lock keeps the needle secure while suturing. This saves time and reduces instrument changes, which many clinicians appreciate when working without a dedicated assistant. Care is needed to keep the suture out of the cutting section while tying knots. At 14 cm it is a comfortable length for intra-oral use. The catalogue lists this pattern as a needle holder with scissors; it appears there as Heger-Olson. Catalogue number 786-463, stamped with the Aura9 mark.$d$,
  array['Suturing and cutting sutures with one instrument', 'Intra-oral suturing after extraction', 'Minor oral surgery'],
  array['Combined needle holder and scissors', 'Ratchet lock', 'Ring handles', 'Length 14 cm', 'Stainless steel, Aura9 mark'],
  array['olsen hegar', 'olsen-hegar', 'hegar olsen', 'needle holder with scissors', 'needle driver', '786-463'],
  array['mayo-hegar-needle-holder', 'castroviejo-needle-holder-14-cm'],
  false, 20, 'seed: catalogue page 42'
),
(
  'mathieu-needle-holder-14-cm', '786-465',
  'Mathieu Needle Holder, 14 cm', 'Mathieu 14 cm', 'Mathieu',
  'needle-holders', '14 cm', null,
  'Mathieu needle holder with palm-grip spring handles and a ratchet that locks and releases in one squeeze.',
  $d$The Mathieu needle holder is held in the palm rather than with fingers through rings. Its curved, spring-loaded handles have a ratchet at the end that locks when squeezed and releases with a further squeeze, so the needle can be grasped and freed with one hand in a single motion. Many clinicians find this palm grip quicker and more natural than ring handles, especially for repeated simple interrupted sutures. The jaws are short and strong for holding heavier needles securely. At 14 cm it suits intra-oral suturing. Catalogue number 786-465, stamped with the Aura9 mark. The Mathieu is also used in many surgical disciplines outside dentistry, and is a popular alternative to the Mayo-Hegar for clinicians who prefer a palm grip.$d$,
  array['Intra-oral suturing', 'Repeated simple interrupted sutures', 'Minor oral surgery'],
  array['Palm-grip spring handles', 'Lock-and-release ratchet in one squeeze', 'Short, strong jaws', 'Length 14 cm', 'Stainless steel, Aura9 mark'],
  array['mathieu needle holder', 'mathieu', 'palm grip needle holder', 'needle driver', '786-465'],
  array['mayo-hegar-needle-holder', 'castroviejo-needle-holder-14-cm'],
  false, 30, 'seed: catalogue page 43'
),
(
  'castroviejo-needle-holder-14-cm', '786-468',
  'Castroviejo Needle Holder, 14 cm', 'Castroviejo 14 cm', 'Castroviejo',
  'needle-holders', '14 cm', null,
  'Fine Castroviejo needle holder with spring handles and lock, for small needles and fine sutures.',
  $d$The Castroviejo needle holder is designed for fine, precise suturing with small needles. It has slim, spring-loaded flat handles that are held like a pencil and rolled between the fingers, giving very fine control of the needle angle. A lock on the handles can be engaged to hold the needle. The delicate jaws are intended for fine needles and fine suture material, as used in periodontal and implant soft-tissue surgery, papilla suturing and grafting procedures. Because of its fine jaws it should not be used with heavy needles, which can damage the tips. At 14 cm it gives enough reach for intra-oral work. Catalogue number 786-468, stamped with the Aura9 mark; the catalogue lists further Castroviejo lengths and tip styles.$d$,
  array['Fine suturing with small needles', 'Periodontal and implant soft-tissue surgery', 'Papilla and graft suturing'],
  array['Pencil-grip spring handles', 'Handle lock', 'Fine jaws for small needles', 'Length 14 cm', 'Stainless steel, Aura9 mark'],
  array['castroviejo needle holder', 'castroviejo', 'micro needle holder', 'fine needle holder', '786-468'],
  array['mathieu-needle-holder-14-cm', 'mayo-hegar-needle-holder'],
  false, 40, 'seed: catalogue page 43'
)
)
insert into public.products (
  slug, sku, name, short_name, pattern, category_id, size, material,
  short_description, description, uses, features, synonyms, related_slugs,
  care_instructions, is_featured, is_published, sort_order, source_ref, stock
)
select
  v.slug, v.sku, v.name, v.short_name, v.pattern, c.id, v.size, v.material,
  v.short_description, v.description, v.uses, v.features, v.synonyms, v.related_slugs,
  care.txt, v.is_featured, true, v.sort_order, v.source_ref, 'in_stock'
from v
join public.categories c on c.slug = v.cat
cross join care
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Variants
-- ---------------------------------------------------------------------------
insert into public.product_variants (product_id, label, sku, sort_order)
select p.id, v.label, v.sku, v.sort_order
from (values
  ('coupland-elevator',        'No. 1 (Fig. 1C), narrow', '786-302',    10),
  ('coupland-elevator',        'No. 2 (Fig. 2C), medium', '786-303',    20),
  ('coupland-elevator',        'No. 3 (Fig. 3C), wide',   '786-304',    30),
  -- TODO(owner): the catalogue gives one code (786-461) for all lengths;
  -- confirm the variant SKU suffixes below.
  ('mayo-hegar-needle-holder', '15 cm',                   '786-461-15', 10),
  ('mayo-hegar-needle-holder', '18 cm',                   '786-461-18', 20),
  ('mayo-hegar-needle-holder', '20 cm',                   '786-461-20', 30)
) as v (slug, label, sku, sort_order)
join public.products p on p.slug = v.slug
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Kits (bundle price TODO -> "Request quote")
-- ---------------------------------------------------------------------------
insert into public.kits (slug, sku, name, short_description, description, category_id, is_featured, is_published, sort_order)
select v.slug, v.sku, v.name, v.short_description, v.description, c.id, true, true, v.sort_order
from (values
  (
    'basic-extraction-kit', 'KIT-EXT-01', 'Basic Extraction Kit', 'extraction-forceps',
    'Four English-pattern forceps and two elevators covering upper and lower anterior teeth and upper molars.',
    $d$A starter extraction set for general practice and new clinics, built from individual Aura9 instruments. It brings together the anterior pair of English-pattern forceps (Fig. 1 for upper incisors and canines, Fig. 4 for lower incisors and canines), the right and left upper molar forceps (Fig. 17 and Fig. 18), a No. 2 Coupland elevator for luxation and a Bein Fig. 1B elevator for roots. Every item is also sold separately, so you can extend the kit with lower molar forceps or additional elevator sizes. Ask us on WhatsApp if you want the kit adjusted for your clinic.$d$,
    10
  ),
  (
    'periodontal-curette-kit', 'KIT-PERIO-01', 'Periodontal Curette Kit', 'scalers-curettes',
    'Four universal curettes: Columbia 13/14, 2R/2L, 4R/4L and Barnhart 5/6.',
    $d$A practical set of four double-ended universal curettes for scaling and root planing around the whole mouth. The Columbia 2R/2L covers anterior teeth and premolars, the 4R/4L premolars and molars, and the 13/14 posterior root surfaces, while the long-shank Barnhart 5/6 reaches deeper posterior pockets. Each instrument has two cutting edges per blade and a rounded toe, and each is also sold separately. Ask us on WhatsApp about bulk pricing for clinics and dental schools.$d$,
    20
  )
) as v (slug, sku, name, cat, short_description, description, sort_order)
join public.categories c on c.slug = v.cat
on conflict do nothing;

insert into public.kit_items (kit_id, product_id, variant_id, qty, sort_order)
select k.id, p.id, pv.id, v.qty, v.sort_order
from (values
  ('basic-extraction-kit',    'extraction-forceps-fig-1-upper-incisors-canines', null::text, 1, 10),
  ('basic-extraction-kit',    'extraction-forceps-fig-4-lower-incisors-canines', null,       1, 20),
  ('basic-extraction-kit',    'extraction-forceps-fig-17-upper-molars-right',    null,       1, 30),
  ('basic-extraction-kit',    'extraction-forceps-fig-18-upper-molars-left',     null,       1, 40),
  ('basic-extraction-kit',    'coupland-elevator',                               '786-303',  1, 50),
  ('basic-extraction-kit',    'bein-root-elevator-fig-1b',                       null,       1, 60),
  ('periodontal-curette-kit', 'columbia-curette-2r-2l',                          null,       1, 10),
  ('periodontal-curette-kit', 'columbia-curette-4r-4l',                          null,       1, 20),
  ('periodontal-curette-kit', 'columbia-curette-13-14',                          null,       1, 30),
  ('periodontal-curette-kit', 'barnhart-curette-5-6',                            null,       1, 40)
) as v (kit_slug, product_slug, variant_sku, qty, sort_order)
join public.kits k on k.slug = v.kit_slug
join public.products p on p.slug = v.product_slug
left join public.product_variants pv on pv.sku = v.variant_sku
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Verification
-- ---------------------------------------------------------------------------
do $$
declare
  n_products int;
  n_variants int;
  n_kit_items int;
begin
  select count(*) into n_products from public.products where source_ref like 'seed:%';
  select count(*) into n_variants from public.product_variants pv
    join public.products p on p.id = pv.product_id where p.source_ref like 'seed:%';
  select count(*) into n_kit_items from public.kit_items ki
    join public.kits k on k.id = ki.kit_id where k.slug in ('basic-extraction-kit', 'periodontal-curette-kit');
  if n_products <> 24 then raise exception 'Expected 24 seeded products, found %', n_products; end if;
  if n_variants <> 6 then raise exception 'Expected 6 seeded variants, found %', n_variants; end if;
  if n_kit_items <> 10 then raise exception 'Expected 10 seeded kit items, found %', n_kit_items; end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (11, 'script_011_seed_products_and_kits')
on conflict do nothing;

commit;

select c.name as category, count(p.id) as products
from public.categories c
join public.products p on p.category_id = c.id
group by c.name, c.sort_order
order by c.sort_order;
