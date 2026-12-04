-- =============================================================================
-- script_014_content_category_copy.sql
-- Number:       014
-- Title:        Content: category intros, buying guides and FAQs
-- Purpose:      Fills public.categories.intro, buying_guide and faqs for the 25
--               seeded categories. Only EMPTY fields are filled (intro/buying_guide
--               null or blank, faqs = []), so anything edited in the admin is kept.
--               Generated from content/category-copy/*.json by
--               scripts/build-category-copy-sql.ts. Do not edit by hand.
-- Depends on:   013 (categories from 003 + 010)
-- Re-runnable:  yes (fills empty fields only; a second run changes nothing)
--
-- ROLLBACK (clears ALL category copy, including later admin edits; use with care):
--   update public.categories set intro = null, buying_guide = null, faqs = '[]'::jsonb;
--   delete from public._schema_scripts where number = 14;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 13) then
    raise exception 'script_014 requires script_013 to be applied first';
  end if;
end;
$$;

create temporary table _category_copy (
  slug text primary key,
  intro text not null,
  buying_guide text not null,
  faqs jsonb not null
) on commit drop;

insert into _category_copy (slug, intro, buying_guide, faqs) values
  ($cc$extraction-forceps$cc$,
   $cc$Extraction forceps are the core of any oral surgery set, and the Aura9 range covers the patterns most clinics in Malaysia reach for every day. Our English-pattern forceps are listed by figure number, from the Fig. 1 for upper incisors and canines to the right and left upper molar pair, Fig. 17 and Fig. 18. Lower anterior, premolar and molar patterns, wisdom-tooth forceps and root forceps complete the English range.

The catalogue also includes American-pattern forceps, children's forceps and root splinter forceps, so you can match the instruments you already use. Every pair is made in stainless steel and stamped with the Aura9 mark and its catalogue code, which makes reordering the exact pattern straightforward.

Each product page shows the figure number, the teeth the pattern is designed for, the price (or "Request quote") and stock status. Add the patterns you need to your enquiry cart and send it to us on WhatsApp, or send a list of figure numbers and we will confirm availability. Clinics building a first set can start with our Basic Extraction Kit.$cc$,
   $cc$Start with the region of the mouth: upper forceps have beaks roughly in line with the handles, lower forceps have beaks at about a right angle. Upper molar forceps come in left and right versions because the pointed beak must face the cheek. Note the pattern family (English or American) as well as the figure number, because the same number can mean different designs in each range. When you inspect a pair, check that the beaks meet evenly, the hinge moves smoothly without play, and the serrations are clean.$cc$,
   $cc$[{"question":"What is the difference between English-pattern and American-pattern forceps?","answer":"English-pattern forceps have a vertical hinge and straight handles, so they open and close in a vertical plane. American-pattern forceps have a horizontal hinge and often curved handles. Both are listed by figure number in the Aura9 catalogue; many clinicians simply choose the pattern they trained with."},{"question":"Why are there separate right and left upper molar forceps?","answer":"Upper molars have two buccal roots and one palatal root, so upper molar forceps have one pointed beak for the buccal side and one rounded beak for the palatal root. Because the pointed beak must face the cheek, the right side (Fig. 17) and left side (Fig. 18) need mirror-image instruments."},{"question":"I can't see the figure number I need. Can I still order it?","answer":"Yes. The website lists our most-requested patterns; the PDF catalogue lists the full range, including American-pattern, children's and root splinter forceps. Send us the figure number or catalogue code on WhatsApp and we will confirm availability and price."},{"question":"Do you sell forceps as a set?","answer":"Our Basic Extraction Kit combines the Fig. 1 and Fig. 4 anterior forceps, the Fig. 17 and Fig. 18 upper molar pair, a Coupland elevator and a Bein root elevator. For a custom set, add the patterns you want to your enquiry cart and we will quote for the whole order."}]$cc$::jsonb),
  ($cc$elevators-luxators$cc$,
   $cc$Elevators are used alongside extraction forceps to loosen teeth and roots, and the Aura9 catalogue includes more than a hundred patterns. The range covers the straight elevators found in almost every surgery, such as the Coupland in three blade widths and the fine Bein root elevator, as well as Seldin, Flohr, Cryer, Warwick James, Winter and Apexo patterns.

You will also find angled and cross-bar root elevators, and longer surgical elevators from the Freer, Williger and Mead families for raising tissue. Each instrument is made in stainless steel and carries the Aura9 mark with its catalogue code, so you can reorder exactly the same blade shape and size.

Product pages list the pattern, figure number, blade options and price or "Request quote" status. Add elevators to your enquiry cart alongside the forceps you need, then send the whole list on WhatsApp. If a pattern from the PDF catalogue is not on the website yet, ask us and we will check stock.$cc$,
   $cc$Choose the blade first: straight elevators such as the Coupland and Bein suit general use, while angled and cross-bar patterns reach roots at awkward angles and are usually bought in left and right pairs. Blade width matters, which is why the Coupland comes in three sizes. Check that the tip is smooth and evenly finished and that the handle gives a secure grip. Store elevators so the tips do not knock against other instruments, as the tip is the part that wears.$cc$,
   $cc$[{"question":"Which elevators should a new clinic start with?","answer":"Many clinics start with a straight Coupland elevator, often in more than one blade width, and a fine root elevator such as the Bein. Our Basic Extraction Kit includes both, together with four extraction forceps."},{"question":"Why do some elevators come in left and right versions?","answer":"Angled and cross-bar elevators have a blade turned to one side, so a mirror-image instrument is needed for the other side of the mouth. These patterns are usually bought as a pair."},{"question":"Do you stock luxators?","answer":"The current Aura9 catalogue focuses on elevators. If you are looking for a specific luxator pattern, send us its name or code on WhatsApp and we will tell you whether we can supply it."},{"question":"How do I order a pattern from the PDF catalogue that is not listed on the website?","answer":"Send us the catalogue code or the pattern name and figure number on WhatsApp. We will confirm availability and price before you order."}]$cc$::jsonb),
  ($cc$periosteal-elevators$cc$,
   $cc$Periosteal elevators and raspatories are used to raise and reflect soft tissue from bone during oral surgery and implant procedures. The Aura9 range includes raspatories from established families such as Williger, Konig, Obwegeser and Tessier, each with its own blade shape and width.

These instruments are designed to work with the surgical elevators, retractors and bone instruments in our catalogue. Like the rest of the Aura9 range, they are made in stainless steel and stamped with the Aura9 mark and catalogue code, which makes it easy to reorder the same pattern when you add chairs or replace a worn instrument.

They are often bought together with surgical retractors, so that tissue can be raised and then held clear while you work.

Products for this category are being added to the website. In the meantime, the PDF catalogue shows every pattern with its code. Send us the names or codes you need on WhatsApp and we will reply with availability and pricing.$cc$,
   $cc$Look at the blade shape and width: narrow, sharp-edged blades suit fine work around papillae, while broader blades cover larger areas. Double-ended patterns give two blade profiles in one instrument. Check that the working edges are even and free of nicks, and that the handle is comfortable for your grip.$cc$,
   $cc$[{"question":"What is the difference between a periosteal elevator and a raspatory?","answer":"The terms overlap. Both describe instruments for raising tissue from bone; \"raspatory\" is the name used for several of the patterns in the Aura9 catalogue, such as the Williger and Obwegeser."},{"question":"Which raspatory patterns are in the Aura9 catalogue?","answer":"The catalogue lists Williger, Konig, Obwegeser and Tessier patterns, among others. The PDF catalogue shows each one with its drawing and code."},{"question":"How can I order these while they are not on the website?","answer":"Send us the pattern names or catalogue codes on WhatsApp. We will confirm stock and price and arrange delivery."}]$cc$::jsonb),
  ($cc$bone-surgery-instruments$cc$,
   $cc$Bone rongeurs, chisels, gouges, bone files and bone curettes are used to shape and smooth bone in oral surgery, periodontal surgery and implant work. The Aura9 catalogue covers each of these groups.

Rongeurs are listed in patterns such as Blumenthal, Mead, Beyer, Luer and Friedman, including mini versions for tighter access. Chisels and gouges come in Partsch, Freer, Lucas and Lambotte patterns, and the range also includes bone files and double-ended bone curettes.

These instruments are used in oral surgery, periodontal and implant clinics. Rongeurs and bone files are often bought together, so that bone can be trimmed first and then smoothed.

All are made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, browse the PDF catalogue for drawings and codes, and send the patterns you need on WhatsApp for availability and a quote.$cc$,
   $cc$For rongeurs, compare jaw size and angle: smaller and mini patterns suit restricted access, and side-cutting or end-cutting jaws suit different tasks. Check that the jaws meet cleanly and the springs or joints operate smoothly. For chisels and gouges, choose blade width and profile, and keep cutting edges protected in storage.$cc$,
   $cc$[{"question":"Which bone rongeur patterns do you supply?","answer":"The Aura9 catalogue lists rongeurs including Blumenthal, Mead, Beyer, Luer and Friedman patterns, plus mini versions of several. The PDF catalogue shows each with its code."},{"question":"Do you supply bone chisels and mallets?","answer":"The catalogue includes chisels and gouges in Partsch, Freer, Lucas and Lambotte patterns. Laboratory mallets are listed under Lab Instruments; ask us on WhatsApp if you need a surgical mallet to match."},{"question":"How do I order bone instruments while they are not on the website?","answer":"Send us the catalogue codes or pattern names on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$implant-surgical-instruments$cc$,
   $cc$Implantology work calls for accurate measuring and careful tissue handling. The Aura9 implantology range brings together the hand instruments that support implant placement.

It includes measuring gauges, bone thickness gauges, bone callipers with a double scale and Castroviejo callipers, including a Weiss modified pattern. Alongside these are periosteal elevators in Buser, Prichard, Goldman-Fox and Molt patterns, and placement instruments. These hand instruments work with the implant system and motor you already use; they are not tied to a particular implant brand.

Measuring instruments are usually bought once per surgical set, while elevators may be needed in more than one size. Many clinics complete an implant tray with needle holders and fine scissors from our other categories.

Every instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, the PDF catalogue lists each item with its drawing. Send us your list on WhatsApp for availability and pricing.$cc$,
   $cc$For measuring instruments, check that the scale is clear and easy to read and that the jaws or tips close accurately. For elevators, choose the blade profile you prefer for raising flaps around implant sites. Keep measuring instruments separate in the cassette so the tips are protected.$cc$,
   $cc$[{"question":"Are these instruments compatible with my implant system?","answer":"These are general hand instruments, such as callipers, gauges and periosteal elevators, rather than system-specific drivers or drills. They are used alongside any implant system. Check your implant manufacturer's kit for system-specific components."},{"question":"Which measuring instruments are in the range?","answer":"The Aura9 catalogue lists a measuring gauge, a bone thickness gauge, a double-scale bone calliper and Castroviejo callipers, including a Weiss modified pattern."},{"question":"How do I order implantology instruments?","answer":"Send us the catalogue codes or names on WhatsApp. We will confirm stock and pricing before you order."}]$cc$::jsonb),
  ($cc$needle-holders$cc$,
   $cc$A good needle holder grips the suture needle securely without twisting, and the right pattern depends on the procedure and the size of suture you use. The Aura9 range covers the common dental and oral surgery patterns.

It includes the Mayo-Hegar in 15, 18 and 20 cm lengths, the Olsen-Hegar with built-in scissors, the ratchet-free Mathieu, and the fine, spring-handled Castroviejo for delicate suturing. The catalogue also lists Crile-Murray, Adson, Gillies, Boynton, Arruga and Baumgartner patterns.

Needle holders are used in oral surgery, periodontal and implant procedures, so many clinics keep more than one pattern: a general Mayo-Hegar for routine suturing and a finer Castroviejo for delicate work. Pair them with suture scissors from our Surgical & Gum Scissors range.

Each needle holder is made in stainless steel and stamped with the Aura9 mark and catalogue code. Product pages show the length, jaw type and price or "Request quote". Add the patterns you need to your enquiry cart and order on WhatsApp.$cc$,
   $cc$Match the needle holder to the work: a Mayo-Hegar suits general suturing, an Olsen-Hegar lets you suture and cut without changing instruments, and a Castroviejo gives fine control with small needles. Choose a length that gives comfortable reach for intraoral access. Check that the jaws close evenly, the ratchet engages securely at each step, and the needle is held firmly without rotating.$cc$,
   $cc$[{"question":"What is the difference between a Mayo-Hegar and an Olsen-Hegar needle holder?","answer":"Both have a ratchet and similar jaws, but the Olsen-Hegar also has scissor blades just behind the jaws, so you can cut the suture without picking up separate scissors."},{"question":"Which length should I choose?","answer":"Longer instruments give more reach for posterior and intraoral access; shorter ones give more control for fine work. The Mayo-Hegar is available in 15, 18 and 20 cm; the Olsen-Hegar, Mathieu and Castroviejo are listed at 14 cm."},{"question":"What is a Castroviejo needle holder used for?","answer":"The Castroviejo has spring handles and fine jaws, held with a pencil grip. It is designed for delicate suturing with small needles, for example in periodontal and implant procedures."}]$cc$::jsonb),
  ($cc$surgical-scissors$cc$,
   $cc$Surgical and gum scissors cover jobs from trimming soft tissue to cutting sutures, and each needs a different blade shape. The Aura9 range includes curved and straight gum scissors, Goldman-Fox scissors with saw-edge blades, fine iris scissors and angled patterns.

The catalogue also lists La Grange, Quinby, Kelly, Locklin, Noyes (Castroviejo), Spencer and Dean scissors, plus Mayo and Metzenbaum surgical scissors. Lengths and blade forms are listed for each pattern so you can match the instruments you already use.

Most clinics keep separate scissors for tissue and for sutures, so the fine blades stay sharp for longer. Iris and Goldman-Fox patterns are common choices for gum work, while Spencer and Dean patterns are often kept for cutting sutures.

Every pair is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes, and send the patterns you need on WhatsApp.$cc$,
   $cc$Decide on blade shape (straight, curved or angled), blade edge (plain or saw-edge) and length. Curved and angled blades help with access in the mouth; saw-edge blades help stop tissue slipping. Dedicated suture scissors protect your fine tissue scissors from blunting. Check that the blades close smoothly along their full length and cut cleanly at the tips.$cc$,
   $cc$[{"question":"What are Goldman-Fox scissors?","answer":"Goldman-Fox scissors are gum scissors with saw-edge (serrated) blades, available curved or straight. The Aura9 catalogue lists them at 13 cm."},{"question":"Do you supply suture scissors?","answer":"The catalogue includes Spencer and Dean scissors, often used for suture cutting, alongside gum, iris and surgical scissors. Send us the pattern you use and we will match it."},{"question":"How do I order scissors while they are not on the website?","answer":"Send the pattern name, length and blade type, or the catalogue code, on WhatsApp. We will confirm availability and price."}]$cc$::jsonb),
  ($cc$tissue-dressing-forceps$cc$,
   $cc$This category covers the gripping instruments used throughout the surgery. The Aura9 catalogue includes haemostatic forceps in Mosquito, Halsted, Crile, Kocher, Pean and Mixter patterns, including baby and micro versions for fine work.

You will also find sponge and dressing forceps with and without ratchet, towel clamps including Backhaus patterns, sterilising and transfer forceps, tissue pliers, cotton and dressing pliers (college tweezers) and tongue-holding forceps. Many patterns come in straight and curved versions.

Cotton pliers and tissue pliers are needed in every examination and surgical set, so they are usually bought in larger numbers than other instruments. Haemostats and towel clamps are added as your surgical work grows.

All are made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, the PDF catalogue shows each pattern with its code. Send us your list on WhatsApp and we will confirm stock and pricing.$cc$,
   $cc$Choose by task and size: fine mosquito haemostats for delicate work, larger Crile or Kocher patterns where more grip is needed, and toothed tissue pliers when tissue must not slip. Check that the jaws align and close along their full length, and that ratchets engage and release cleanly. Cotton pliers are needed in quantity, so plan for one per examination set.$cc$,
   $cc$[{"question":"What is the difference between Halsted-Mosquito and Crile haemostatic forceps?","answer":"Mosquito patterns are smaller and finer, suited to delicate work. Crile forceps are larger, with serrations along the jaws. The Aura9 catalogue lists both, along with baby and micro versions."},{"question":"Are cotton and dressing pliers the same as college tweezers?","answer":"Yes. Cotton and dressing pliers, often called college tweezers, are used for placing and removing cotton rolls and small items. They are part of a standard examination set."},{"question":"How do I order these instruments while they are not on the website?","answer":"Send us the pattern names or catalogue codes on WhatsApp. We will confirm availability and price."}]$cc$::jsonb),
  ($cc$retractors$cc$,
   $cc$Retractors hold soft tissue clear of the working area, from cheek and lip retraction in routine dentistry to flap retraction in surgery. The Aura9 range includes cheek retractors in Greene, Buchs, Alm and Kocher patterns, and surgical retractors such as Langenbeck, Farabeuf and Roux (supplied as a set).

There are also small-curve retractors in sharp and blunt versions, flexible-shaft retractors and Strandell-Stille patterns. Skin hooks are listed in Frazier, Gillies, Kilner, Joseph and Freer patterns.

Cheek retractors are used every day in general practice, while flap retractors and skin hooks are mainly needed for oral surgery and implant work. Double-ended patterns give two blade sizes in one instrument, which helps keep surgical trays compact.

Every retractor is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes, and send the patterns you need on WhatsApp.$cc$,
   $cc$Match the blade to the tissue and access: broad cheek retractors for visibility in routine work, narrower blades and sharp or blunt hooks for flap retraction. Double-ended patterns give two blade sizes in one instrument. Check that edges are smooth and that the handle gives a secure, comfortable grip for an assistant.$cc$,
   $cc$[{"question":"Which cheek retractors are in the Aura9 range?","answer":"The catalogue lists cheek retractors in Greene, Buchs, Alm and Kocher patterns, among others."},{"question":"What is the difference between sharp and blunt retractors?","answer":"Sharp-tipped retractors and hooks hold tissue firmly with little pressure, while blunt versions are used where a sharp tip is not wanted. The catalogue lists several patterns in both versions."},{"question":"How do I order retractors while they are not on the website?","answer":"Send the pattern name or catalogue code on WhatsApp and we will confirm stock and price."}]$cc$::jsonb),
  ($cc$scalpel-handles$cc$,
   $cc$Scalpel handles hold disposable surgical blades, and the handle number determines which blades fit. The Aura9 range includes the Fig. 3 handle, the most common choice for dental and oral surgery, together with variations such as the Fig. 3L (long) and Fig. 3G.

The Fig. 4 handle takes larger blades, and the Fig. 5, 5A and 7 patterns are also listed. Handles are made in stainless steel, marked with the Aura9 mark and the handle number, and reused after sterilisation; blades are single-use and bought separately.

Because the blade is changed after every use, the handle is the part you keep. A clinic doing regular oral surgery usually keeps several handles, so a sterile one is always ready for the next patient.

Products for this category are being added to the website. Until then, see the PDF catalogue for each handle's drawing and code, and send us the handle numbers you need on WhatsApp.$cc$,
   $cc$Choose the handle number for the blades you use: a Fig. 3 handle takes the smaller blades common in dentistry, such as numbers 11, 12, 15 and 15C, while a Fig. 4 handle takes larger blades. Long handles help with reach in the mouth. Check that the blade fitting is precise so blades seat firmly.$cc$,
   $cc$[{"question":"Which scalpel handle is used in dentistry?","answer":"The Fig. 3 handle is the usual choice in dentistry, as it takes the smaller blade sizes commonly used intraorally. A long version (Fig. 3L) gives more reach."},{"question":"Do you sell scalpel blades?","answer":"Our range is stainless-steel hand instruments, so we supply the handles. Blades are single-use consumables; ask us on WhatsApp if you need help sourcing them."},{"question":"How do I order a handle?","answer":"Send the handle number (for example Fig. 3 or Fig. 3L) or catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$scalers-curettes$cc$,
   $cc$Periodontal instruments get more daily use than almost anything else in the surgery, so it pays to have the right patterns in the right numbers. The Aura9 range covers universal curettes such as the Columbia 2R/2L, 4R/4L and 13/14 and the Barnhart 5/6, as well as area-specific Gracey curettes.

It also includes sickle scalers such as the Jacquette and Towner-Jacquette, McCall and Younger-Good patterns, Hirschfeld files, periodontal chisels, and Kirkland and Orban periodontal knives. Periodontal pocket probes are part of the same range: Williams, Merritt B, Goldman-Fox, University of Michigan and colour-coded CP probes.

Clinics and hygienists usually keep several sets per chair, so one set can be in use while another is being cleaned and sterilised.

Every instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Product pages list the pattern and working ends with a price or "Request quote". For a ready-made set, see our Periodontal Curette Kit.$cc$,
   $cc$Universal curettes, such as the Columbia and Barnhart patterns, are designed to adapt to most tooth surfaces. Gracey curettes are area-specific, so they are bought as a series to cover the whole mouth. Sickle scalers are designed for supragingival work. Look for even, sharp cutting edges and balanced handles, and plan for regular sharpening; a worn or over-sharpened blade should be replaced.$cc$,
   $cc$[{"question":"What is the difference between a universal curette and a Gracey curette?","answer":"A universal curette, such as the Columbia 13/14 or Barnhart 5/6, has two cutting edges and is designed to adapt to most tooth surfaces. A Gracey curette is area-specific, with one cutting edge, so several numbers are used together to cover the whole mouth."},{"question":"What is in the Periodontal Curette Kit?","answer":"Four double-ended universal curettes: Columbia 13/14, Columbia 2R/2L, Columbia 4R/4L and Barnhart 5/6."},{"question":"Which periodontal probes do you supply?","answer":"The catalogue lists Williams, Merritt B, Goldman-Fox and University of Michigan probes, and CP-11 and CP-12 colour-coded probes, among others. Several are also available as double-ended explorer/probe combinations."},{"question":"How often should scalers and curettes be sharpened?","answer":"Sharp instruments need less force, so most clinics sharpen regularly rather than waiting until an edge feels dull. Follow a consistent sharpening routine, and replace instruments whose blades have become thin through wear."}]$cc$::jsonb),
  ($cc$probes-explorers$cc$,
   $cc$Explorers and probes are among the first instruments picked up in every examination, so most clinics keep several per chair. The Aura9 range lists explorers by figure number, including the widely used Fig. 23 (shepherd's hook), the Fig. 17 and the Fig. 2, as well as many other single-ended patterns.

There are also double-ended combinations that pair an explorer with a second explorer or a periodontal probe, such as the 23/17, 6/23 and 23/CP-12. The Nabers furcation probe and Williams, Goldman-Fox and University of Michigan probes are listed too.

Students buying a first examination kit often start with a double-ended explorer and a periodontal probe, then add more figures as their clinical work develops.

All are made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for each pattern's drawing, and send us the figure numbers you need on WhatsApp.$cc$,
   $cc$Choose tip shape for the job: a shepherd's hook (Fig. 23) is a common general explorer, while other figures offer different angles for posterior access. Double-ended combinations reduce instrument changes during an examination. Check that tips are fine and even, and plan for enough explorers per chair to allow for sterilisation turnaround.$cc$,
   $cc$[{"question":"What does a double-ended explorer such as 23/CP-12 mean?","answer":"It has a different working end on each side: in this case a Fig. 23 explorer on one end and a CP-12 periodontal probe on the other. Combinations save picking up a second instrument during an examination."},{"question":"What is a Nabers probe?","answer":"A Nabers probe has a curved working end designed for examining furcation areas. It is listed in the Aura9 catalogue alongside straight periodontal probes."},{"question":"How do I order explorers while they are not on the website?","answer":"Send us the figure numbers (for example Fig. 23 or 23/17) or catalogue codes on WhatsApp. We will confirm availability and price."}]$cc$::jsonb),
  ($cc$mirrors$cc$,
   $cc$Mouth mirrors are needed in every examination set, and most clinics buy them in quantity. The Aura9 range includes plane (flat) mirrors and magnifying mirrors in size 4 (22 mm) and size 5 (24 mm), including cone-socket versions, along with mirror handles in solid and hollow patterns.

Mirror heads are consumable: they scratch with repeated cleaning and use and need to be replaced from time to time, while a good handle lasts much longer. Buying heads and handles that fit together means you only replace the part that wears. Handles are made in stainless steel and stamped with the Aura9 mark.

Clinics and dental schools usually order mirrors in quantity rather than singly.

Products for this category are being added to the website. Until then, the PDF catalogue lists each mirror and handle with its code. Send us the sizes and quantities you need on WhatsApp and we will reply with availability and pricing.$cc$,
   $cc$Size 4 (22 mm) and size 5 (24 mm) are common choices for adult examinations. Plane mirrors give a true image; magnifying mirrors enlarge it. Choose a handle weight and diameter that is comfortable for long sessions, and check that heads and handles fit each other before you buy in quantity.$cc$,
   $cc$[{"question":"What is the difference between plane and magnifying mirrors?","answer":"A plane (flat) mirror gives an unmagnified image. A magnifying mirror enlarges the image. Both are listed in sizes 4 (22 mm) and 5 (24 mm)."},{"question":"Do you sell mirror heads and handles separately?","answer":"Yes. The catalogue lists mirror heads and hollow handles. Tell us which handles you already use and we will confirm the heads that fit."},{"question":"Can I order mirrors in bulk?","answer":"Yes. Send the sizes and quantities on WhatsApp, or see our Wholesale page for clinic and bulk orders."}]$cc$::jsonb),
  ($cc$restorative-filling-instruments$cc$,
   $cc$Restorative instruments place, condense, shape and finish filling materials, and most clinicians have strong preferences for particular patterns. The Aura9 range includes plastic filling instruments by figure number, such as Fig. 1 to Fig. 6 and their L versions.

Also listed are named patterns including Ward, Woodson, Tanner, Hollenback, Westcott and Ladmore, ball-ended instruments and Marquette serrated instruments, along with a six-piece set.

Restorative instruments are among the most-used items in general practice. Most clinicians build a personal set over time, starting with a few plastic instruments, a condenser and a burnisher, then adding patterns for particular materials and cavity types.

Every instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, the PDF catalogue shows each pattern with its drawing. Send us the figure numbers or names you need on WhatsApp for availability and pricing.$cc$,
   $cc$Match the working ends to your materials and techniques: flat-bladed plastic instruments for placing and shaping, condensers for packing, and burnishers for smoothing. Double-ended patterns reduce instrument changes. Check that working ends are smooth and well finished, as surface marks transfer to the restoration.$cc$,
   $cc$[{"question":"What does \"L\" mean after a figure number, as in Fig. 1L?","answer":"In the Aura9 catalogue, the L versions are listed next to the standard figures as a variation of the same pattern. Check the drawings in the PDF catalogue, or ask us on WhatsApp, to confirm which suits your technique."},{"question":"Do you sell restorative instruments as a set?","answer":"The catalogue lists a set of six pieces. You can also build your own set by adding individual patterns to your enquiry cart."},{"question":"How do I order a specific pattern?","answer":"Send the pattern name and figure number, or the catalogue code, on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$amalgam-instruments$cc$,
   $cc$This category brings together the hand instruments used for carving and finishing amalgam restorations, along with related carvers. The Aura9 catalogue lists carvers including cleoid-discoid, Frahm, Wiland, interproximal and off-angle interproximal patterns, and the USC carver, alongside numbered figures.

The range also includes a stainless-steel amalgam well, amalgam carriers in mini, regular, large and jumbo sizes with single and double-ended options, and instruments for subgingival application of medicaments. All are made in stainless steel and stamped with the Aura9 mark and catalogue code.

Carvers with fine, crisp edges are also useful for shaping other restorative materials, so many clinicians keep a few patterns in their restorative set even where amalgam is used less often.

Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes. Send us the patterns or sizes you need on WhatsApp and we will confirm availability and pricing.$cc$,
   $cc$Choose carvers by the surfaces you work on: cleoid-discoid patterns for occlusal anatomy, interproximal carvers for contacts and margins. For amalgam carriers, choose the barrel size to suit your cavity sizes; double-ended carriers give two sizes in one instrument. Check that edges are crisp and that the carrier's plunger moves freely.$cc$,
   $cc$[{"question":"What is a cleoid-discoid carver?","answer":"A double-ended carver with a pointed, claw-shaped (cleoid) end and a disc-shaped (discoid) end, used for carving occlusal anatomy."},{"question":"Which amalgam carrier sizes are available?","answer":"The catalogue lists mini, regular, large and jumbo sizes, plus double-ended regular/jumbo and mini/regular carriers."},{"question":"How do I order these while they are not on the website?","answer":"Send the pattern names, sizes or catalogue codes on WhatsApp and we will reply with availability and price."}]$cc$::jsonb),
  ($cc$excavators-cavity-preparation$cc$,
   $cc$Excavators and hand cutting instruments are used to remove carious dentine and refine cavity walls and margins. The Aura9 range lists excavators by figure number, from small spoon excavators to larger double-ended patterns such as 125/126, 127/128 and 131/132. An oval spoon pattern is listed too.

The cavity preparation range includes Black's pattern hand cutting instruments (for example Black 26 to 29, 77-78 and 79-80) and Wedelstaedt chisels. All are made in stainless steel and stamped with the Aura9 mark and catalogue code.

Excavators are bought in several sizes, as the spoon must suit the cavity, and double-ended patterns give two sizes or mirror-image ends in one instrument. Hand cutting instruments remain useful for refining walls and margins alongside rotary instruments.

Products for this category are being added to the website. Until then, the PDF catalogue shows every pattern with its drawing. Send us the figure numbers you need on WhatsApp for availability and pricing.$cc$,
   $cc$Choose excavator size by spoon diameter: small spoons for small cavities and fine work, larger spoons for bulk removal. For hand cutting instruments, Black's numbering describes blade width, length and angle, so match the numbers to the instruments you already use. Keep cutting edges sharp and protected in a cassette.$cc$,
   $cc$[{"question":"What does a double figure number such as 125/126 mean?","answer":"Double-ended instruments carry a working end on each side, usually mirror images or two sizes. The figure numbers refer to each end."},{"question":"What are Black's pattern instruments?","answer":"Black's pattern hand cutting instruments, such as hatchets, hoes and chisels, are described by a number system that gives blade width, length and angle. The Aura9 catalogue lists several, including Black 26 to 29 and 77-78 to 79-80."},{"question":"How do I order excavators while they are not on the website?","answer":"Send the figure numbers or catalogue codes on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$cement-spatulas$cc$,
   $cc$Cement spatulas are used to mix cements, liners and impression pastes on a pad or glass slab. The Aura9 range lists cement spatulas by figure number, with different blade lengths, widths and flexibility for different materials.

A spatula is a simple instrument, but a blade that is the right size and stiffness for the material makes mixing quicker and more even. Most clinics keep a few patterns: a narrower blade for small mixes and a wider, firmer blade for larger quantities and heavier materials. Each spatula is made in stainless steel and stamped with the Aura9 mark and catalogue code.

Most clinics keep at least one spatula in every surgery, plus a spare.

Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes. Plaster and alginate spatulas for the laboratory are listed under Lab Instruments. Send us the figure numbers you need on WhatsApp.$cc$,
   $cc$Match the blade to the material and mix size: small, flexible blades for liners and small cement mixes, larger and stiffer blades for heavier materials. Check that the blade is smooth and free of burrs so it wipes clean easily, and that the handle gives a comfortable grip.$cc$,
   $cc$[{"question":"Which cement spatulas are in the Aura9 catalogue?","answer":"The catalogue lists cement spatulas by figure number, including Fig. 1, Fig. 2 and Fig. 3 patterns. The PDF catalogue shows each blade shape."},{"question":"Do you supply plaster and alginate spatulas?","answer":"Yes. Larger spatulas for plaster and alginate are listed under Lab Instruments."},{"question":"How do I order a spatula while it is not on the website?","answer":"Send the figure number or catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$matrix-retainers$cc$,
   $cc$Matrix retainers hold a matrix band around a tooth so that a restoration can be placed and shaped with a proper contour and contact. The Aura9 range includes Tofflemire universal retainers, with junior and senior versions, and Ivory retainers, including the Ivory 1, 8, 8N and 12.

Siqveland retainers come in narrow and wide versions, and Didner retainers are listed too. Each pattern holds the band in its own way, and many clinicians keep more than one type for different situations.

Retainers are reusable while bands are single-use, so choose a retainer that suits the band sizes you use. Many clinics keep a junior Tofflemire for smaller teeth alongside a universal one.

Retainers are made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for each retainer's drawing and code, and send the patterns you need on WhatsApp for availability and pricing.$cc$,
   $cc$Tofflemire retainers are widely used and take standard matrix bands; the junior size suits smaller teeth. Ivory and Siqveland retainers hold the band differently, and some clinicians prefer them for particular situations. Check that the locking mechanism holds firmly and releases smoothly, and that the bands you use fit the retainer.$cc$,
   $cc$[{"question":"Which Tofflemire retainers do you supply?","answer":"The Aura9 catalogue lists the Tofflemire universal, junior and senior retainers."},{"question":"Do you sell matrix bands?","answer":"Our range is stainless-steel hand instruments, so we focus on the retainers. Ask us on WhatsApp if you need help with bands to match."},{"question":"How do I order a retainer while it is not on the website?","answer":"Send the pattern name (for example Tofflemire universal or Ivory 8) or the catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$rubber-dam-instruments$cc$,
   $cc$Rubber dam isolation needs a small group of dedicated instruments, and the Aura9 range covers all of them. Rubber dam punches and clamp forceps are listed in Ivory, Ivory lightweight, Brewer, Stokes and Ainsworth patterns.

Clamps are listed by figure number, with winged clamps grouped for molars, premolars (bicuspids) and labial use. A selection of clamps across those groups covers most everyday isolation.

Rubber dam is used in endodontics, adhesive restorations and many other procedures. A basic set of a punch, clamp forceps and a handful of clamps covers most needs; add further clamps as you meet teeth that the first selection does not fit.

Every instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes, and send the figure numbers you need on WhatsApp.$cc$,
   $cc$A basic kit includes a punch, clamp forceps and a selection of clamps for molars, premolars and anterior teeth. Clamp numbers differ between makers, so compare the jaw shape as well as the figure number when replacing a clamp. Check that the clamp jaws are even and that the forceps hold the clamp securely and release it cleanly.$cc$,
   $cc$[{"question":"What are winged rubber dam clamps?","answer":"Winged clamps have small extensions that hold the dam sheet, so the clamp and dam can be placed together. The Aura9 catalogue lists winged clamps for molars, bicuspids and labial use, alongside other clamps by figure number."},{"question":"Which clamps should I start with?","answer":"Most clinics start with a few molar clamps, a premolar clamp and an anterior clamp, then add figures for particular teeth. The PDF catalogue groups clamps by tooth type to make choosing easier."},{"question":"How do I order rubber dam instruments while they are not on the website?","answer":"Send the clamp figure numbers and the forceps or punch pattern on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$orthodontic-pliers-instruments$cc$,
   $cc$The Aura9 orthodontic range is one of the largest sections of our catalogue. It covers wire-bending pliers, cutters, band and bracket instruments and pliers for removable appliance work.

On the website you will find the debonding plier, the long posterior band remover, the Tweed loop-forming plier and the hard wire cutter. The catalogue adds distal end cutters (including mini-head versions) and soft wire and ligature cutters. Bending and forming pliers come in Adams, Aderer, Angle, Nance, Tweed, Young, Schwarz, How and Peeso patterns, plus bird beak, light-wire and clasp-forming pliers.

Specialist orthodontic practices and general dentists who offer orthodontics can order from the full range.

For fixed appliances there are Mathieu and ligature-tying pliers, elastic ligature placers, separating pliers, band pushers and setters, and bracket positioning gauges and tweezers. Every instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Add what you need to your enquiry cart and order on WhatsApp.$cc$,
   $cc$Identify pliers by jaw shape rather than name alone, as names vary between makers: round and pyramidal beaks for bending, cutting edges for wire and ligatures, and specialised jaws for bands and brackets. Respect the wire size each cutter or plier is designed for; cutting harder or thicker wire than intended damages the jaws. Check that the joint is smooth with no play and that the jaw tips meet accurately.$cc$,
   $cc$[{"question":"What is the difference between a hard wire cutter and a ligature cutter?","answer":"A hard wire cutter is built to cut heavier archwires and clasp wire. A ligature cutter has fine jaws for soft ligature wire close to the bracket. Using a fine cutter on hard wire damages the cutting edges."},{"question":"Do any of your pliers have tungsten carbide inserts?","answer":"The catalogue lists the Modell Marburg plier with carbide-insert jaws, alongside smooth and serrated versions. For other patterns, check the product page or ask us on WhatsApp before ordering."},{"question":"Which pliers are used for removable appliances?","answer":"Wire-bending pliers such as the Adams, Aderer, Young and clasp-forming pliers are commonly used for removable appliance work. The PDF catalogue lists each with its drawing."},{"question":"Can I order an orthodontic instrument that isn't on the website yet?","answer":"Yes. Send the pattern name or catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$crown-prosthetic-instruments$cc$,
   $cc$Crown and prosthetic work needs accurate measuring and careful handling of crowns, wax and metal. The Aura9 range brings together the hand instruments used at the chair and in the lab for this work.

For measuring, the catalogue lists a Boley gauge and Iwanson callipers, with versions for metal and for wax. For removing crowns and bridges, there are crown removers, including an automatic version with five points, and crown scissors with straight and curved saw-edge blades. The range also includes crown spreaders, Miller articulating paper forceps, and plastic and plaster cutting pliers.

These instruments are used by general dentists, prosthodontists and dental laboratories alike.

Each instrument is made in stainless steel and stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, the PDF catalogue shows every pattern with its drawing and code. Send us the items you need on WhatsApp for availability and pricing.$cc$,
   $cc$For callipers and gauges, choose a version to suit your material, as wax and metal versions are listed separately, and check that the reading is clear and the jaws close accurately. For crown removers, choose between manual and automatic (sliding-weight) designs; an automatic remover with several points covers more crown shapes.$cc$,
   $cc$[{"question":"What is an Iwanson calliper used for?","answer":"An Iwanson calliper measures the thickness of crowns, wax patterns and metal castings. The Aura9 catalogue lists versions for metal and for wax."},{"question":"What is an automatic crown remover?","answer":"An automatic crown remover has a sliding weight on the shaft that delivers a tap to the crown margin, instead of a separate mallet. The Aura9 catalogue lists an automatic remover with five points, alongside manual removers."},{"question":"How do I order crown instruments while they are not on the website?","answer":"Send the instrument name or catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$impression-trays$cc$,
   $cc$Stainless-steel impression trays are rigid, reusable and easy to sterilise, so many clinics keep a set alongside disposable trays. The Aura9 range covers every common style.

On the website you will find full-arch sets of eight trays (an upper and a lower in sizes 0, 1, 2 and 3) in perforated (punched), mesh and solid designs, and a ten-piece solid partial set (U1 to U5 and L1 to L5). The catalogue adds XL trays, quadrant trays made in mirror-image pairs, and adjustable trays in perforated and solid versions.

Metal trays are bought in sets because a clinic needs every size ready. Many also keep a second set of their busiest sizes, so one is available while another is being sterilised.

Aura9 trays are made from 18/8 stainless steel and stamped with the Aura9 mark. Product pages show what is in each set and the price or "Request quote". For help choosing between styles, read our guide to perforated vs solid impression trays.$cc$,
   $cc$Perforated and mesh trays hold impression material mechanically, which is why they are the usual choice for alginate. Solid trays have no holes and are used with a tray adhesive. Partial and quadrant trays suit sectional work. Keep a full run of sizes so the tray fits each arch with room for an even layer of material, and clean set material from perforations straight after use.$cc$,
   $cc$[{"question":"Should I choose perforated or solid impression trays?","answer":"Perforated and mesh trays lock the material in through their holes, which suits alginate. Solid trays rely on tray adhesive. Always follow the impression material manufacturer's instructions. Our buying guide compares the options in detail."},{"question":"What sizes are in a set?","answer":"The full-arch sets contain eight trays: upper and lower in sizes 0, 1, 2 and 3. The solid partial set contains ten trays, U1 to U5 and L1 to L5. XL trays are listed in the catalogue."},{"question":"What are the trays made of?","answer":"Aura9 impression trays are made from 18/8 stainless steel and are designed to be cleaned and sterilised for reuse."},{"question":"Do you sell single trays?","answer":"The website lists sets. The catalogue also lists individual trays by size; send us the codes or sizes you need on WhatsApp."}]$cc$::jsonb),
  ($cc$instrument-trays$cc$,
   $cc$Instrument trays and cassettes keep instruments organised through use, cleaning, sterilisation and storage. The Aura9 range includes complete instrument trays with a perforated or solid base, a lid and an insert frame holding 16 or 23 instruments.

The catalogue lists bases at 284 × 183 × 17 mm and lids at 288 × 187 × 29 mm, which can also be bought separately. Flat stainless-steel trays are listed in sizes from 6" × 8" to 10" × 12", with or without lids, together with shallow trays.

Using one tray size across the clinic makes storage simpler and keeps every set in the same order.

The range also covers an endodontic box, cotton holders, a forceps jar and a spirit lamp. Everything is made in stainless steel and stamped with the Aura9 mark. Products for this category are being added to the website. Until then, see the PDF catalogue for dimensions and codes, and send us your list on WhatsApp.$cc$,
   $cc$Cassette-style trays with an insert frame hold instruments in order through cleaning and sterilisation, so a set is ready to use straight from the steriliser. Choose 16 or 23 places to match your typical set, and a perforated base where cleaning solutions and steam need to reach the instruments. Check that the dimensions fit your steriliser chamber and storage drawers before ordering in quantity.$cc$,
   $cc$[{"question":"What is the difference between a perforated and a solid base?","answer":"A perforated base lets water, cleaning solutions and steam pass through around the instruments. A solid base contains instruments and debris. The Aura9 catalogue lists complete trays with either base."},{"question":"Will the trays fit my steriliser?","answer":"The catalogue lists the base at 284 × 183 × 17 mm and the lid at 288 × 187 × 29 mm. Check these against your steriliser's chamber and tray sizes before ordering."},{"question":"How do I order instrument trays while they are not on the website?","answer":"Send the tray type, size and quantity, or the catalogue codes, on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$dental-syringes$cc$,
   $cc$This category covers local anaesthetic cartridge syringes and the small air and water instruments used at the chair. The Aura9 range includes standard cartridge syringes, aspirating cartridge syringes and intraligamentary syringes.

Alongside these are chip blowers, water syringes and a film holder for ten films. The syringes are reusable stainless-steel instruments designed to take standard local anaesthetic cartridges with disposable needles, which are bought separately.

Cartridge syringes are used every day in general practice, so most clinics keep at least one per chair plus spares to allow for sterilisation. Check that the syringe suits the cartridges and needles you already buy before ordering in quantity.

Every instrument is stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for each item's drawing and code. Send us the types and quantities you need on WhatsApp for availability and pricing.$cc$,
   $cc$Choose between a standard and an aspirating cartridge syringe according to your technique; intraligamentary syringes are a separate, specialised design. Check that the syringe takes the cartridge size and needle fitting you use, that the thumb ring and plunger move smoothly, and that the needle hub threads cleanly.$cc$,
   $cc$[{"question":"What is an aspirating cartridge syringe?","answer":"An aspirating syringe has a harpoon or similar fitting on the plunger that engages the cartridge bung, so the plunger can be drawn back to aspirate before injecting."},{"question":"Do you sell needles and anaesthetic cartridges?","answer":"No. We supply reusable stainless-steel hand instruments. Needles and cartridges are consumables that you buy from your usual supplier."},{"question":"How do I order a syringe while it is not on the website?","answer":"Send the syringe type or catalogue code on WhatsApp and we will confirm availability and price."}]$cc$::jsonb),
  ($cc$lab-instruments$cc$,
   $cc$Dental laboratories and prosthetic clinics need their own set of hand instruments for wax-up, plaster work and articulation. The Aura9 lab range starts with wax and modelling carvers in Le Cron, Vehe, Beale, Roach, Gritman, Zahle and Hylin patterns, as well as P.K. Thomas instruments in Fig. 1 to Fig. 4.

For plaster and alginate there are mixing spatulas, including a Gritman pattern. The catalogue also lists chrome-plated articulators for full arch, crown and bridge and full denture work, plus mallets, plaster shears, fret saws and blades, and a complete laboratory set.

Students on prosthetic and technician courses often start with a small set of carvers and a spatula, then add patterns as their work develops.

Instruments are stamped with the Aura9 mark and catalogue code. Products for this category are being added to the website. Until then, see the PDF catalogue for drawings and codes. Dental schools and labs can send a full list on WhatsApp for a quote.$cc$,
   $cc$Choose wax carvers by working-end shape: Le Cron and P.K. Thomas patterns are popular for detailed wax-up, while broader carvers suit bulk shaping. For articulators, match the type to the work: crown and bridge, full arch or full denture. A laboratory set is a simple starting point for students and new labs.$cc$,
   $cc$[{"question":"What are P.K. Thomas instruments?","answer":"P.K. Thomas instruments are a series of wax-adding and carving instruments used for building up wax patterns. The Aura9 catalogue lists Fig. 1 to Fig. 4."},{"question":"Which articulators do you supply?","answer":"The catalogue lists chrome-plated articulators for full arch, crown and bridge and full denture work. Send us your requirements on WhatsApp and we will help you choose."},{"question":"Do you supply dental schools and laboratories?","answer":"Yes. Send your list of patterns and quantities on WhatsApp, or see the Wholesale page for bulk orders."}]$cc$::jsonb);

update public.categories c
set
  intro        = case when nullif(btrim(c.intro), '') is null then v.intro else c.intro end,
  buying_guide = case when nullif(btrim(c.buying_guide), '') is null then v.buying_guide else c.buying_guide end,
  faqs         = case when c.faqs = '[]'::jsonb then v.faqs else c.faqs end
from _category_copy v
where c.slug = v.slug
  and (
    nullif(btrim(c.intro), '') is null
    or nullif(btrim(c.buying_guide), '') is null
    or c.faqs = '[]'::jsonb
  );

-- Verification: every category in the copy now has an intro, a buying guide and FAQs.
do $$
declare
  missing text;
begin
  select string_agg(v.slug, ', ') into missing
  from _category_copy v
  join public.categories c on c.slug = v.slug
  where nullif(btrim(c.intro), '') is null
     or nullif(btrim(c.buying_guide), '') is null
     or jsonb_array_length(c.faqs) = 0;
  if missing is not null then
    raise exception 'Category copy missing after update: %', missing;
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (14, 'script_014_content_category_copy')
on conflict do nothing;

commit;

select slug,
       array_length(regexp_split_to_array(btrim(intro), '\s+'), 1) as intro_words,
       jsonb_array_length(faqs) as faqs
from public.categories
order by sort_order, slug;
