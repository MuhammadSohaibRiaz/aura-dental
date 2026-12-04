# Buying guides: outlines

The brief (§ Content) asks for 8 guides of 1,000–1,800 words each, original, with internal links and an author/reviewer box. Two are written and published; the other six are outlined here, ready to draft.

To publish a guide:

1. Write `content/guides/<slug>.mdx`.
2. Add its metadata to `src/lib/guides/registry.ts` (`GUIDES`) and its loader to `GUIDE_LOADERS`.
3. Run `npm run build && npm run seo:check`.

Hub, article page, `Article` JSON-LD, sitemap entry, OG image and "related guides" boxes on category and product pages all follow from the registry.

**Rules for every guide**

- Describe instruments, not treatment outcomes. No medical claims.
- No invented facts: no certifications, steel grades beyond "18/8 stainless steel", warranties, stock counts, or school requirements we have not confirmed.
- Use Malaysian/British English (sterilise, colour, catalogue).
- Reviewer box stays empty until a real dentist has reviewed the guide; then fill `reviewer` in the registry.

| #   | Guide                                                   | Status                                                            |
| --- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | How to choose dental extraction forceps                 | **Published** (`/guides/how-to-choose-dental-extraction-forceps`) |
| 2   | Perforated vs solid impression trays                    | **Published** (`/guides/perforated-vs-solid-impression-trays`)    |
| 3   | Basic instrument kit for a new clinic in Malaysia       | Outline                                                           |
| 4   | Dental student instrument list                          | Outline (needs owner input)                                       |
| 5   | Sterilising and maintaining stainless-steel instruments | Outline                                                           |
| 6   | Elevators vs luxators                                   | Outline                                                           |
| 7   | Orthodontic pliers guide                                | Outline                                                           |
| 8   | Buying instruments in bulk for a clinic                 | Outline (needs owner input)                                       |

---

## 3. Basic instrument kit for a new clinic in Malaysia

- **Slug:** `basic-dental-instrument-kit-new-clinic-malaysia`
- **SEO title:** Basic Dental Instrument Kit for a New Clinic
- **Search intent:** a dentist or practice manager setting up a clinic, listing hand instruments to buy.
- **Target length:** 1,400–1,700 words.

Outline:

1. **Intro.** Hand instruments are a large share of the opening order. How to plan quantities around chairs and sterilisation turnaround, not just the instrument types.
2. **Planning quantities.** Sets per chair × cycles per day. Why a clinic needs more examination sets than chairs, since one set is in use, one in the steriliser and one ready.
3. **Examination set.** Mirror, probe/explorer, tweezers. Links: [Mirrors], [Probes & Explorers], [Tissue & Dressing Forceps].
4. **Periodontal and scaling.** Scalers, curettes, the Periodontal Curette Kit. Links: [Scalers & Curettes], kit `/kits#periodontal-curette-kit`.
5. **Restorative.** Plastic instruments, condensers, carvers, excavators, cement spatulas, matrix retainers. Links to the five categories.
6. **Extraction and minor oral surgery.** Basic forceps set and elevators (link to guide 1 and the Basic Extraction Kit). Also needle holders, scissors, scalpel handles, retractors.
7. **Impressions.** Tray sets (link to guide 2).
8. **Storage and sterilisation.** Instrument trays/cassettes (link to [Instrument Trays] and guide 5).
9. **Checklist table.** Category | typical starting quantity per chair. Mark this "planning guide, adjust to your services" and keep it to ranges, not prescriptions.
10. **Ordering.** Enquiry cart → WhatsApp; bulk quote via `/wholesale`.

Owner input needed: none essential. Optional: real opening-order examples from clinics you have supplied, used only with permission.

---

## 4. Dental student instrument list

- **Slug:** `dental-student-instrument-list-malaysia`
- **SEO title:** Dental Student Instrument List (Malaysia)
- **Search intent:** students at Malaysian dental schools buying their own kit.
- **Target length:** 1,000–1,400 words.

Outline:

1. **Intro.** Schools issue their own lists. This guide explains the common items and how to read the list. It is not a substitute for your school's list.
2. **Reading your school's list.** Pattern names, figure numbers, single- vs double-ended instruments, and why the exact pattern matters.
3. **Pre-clinical / phantom-head items.** Mirror, probe, tweezers, plastic instruments, carvers, condensers, excavators, spatulas, wax carvers (link [Lab Instruments]).
4. **Clinical years.** Periodontal instruments, extraction basics (guide 1), impression trays (guide 2).
5. **Looking after a personal kit.** Marking instruments, cassettes, sterilisation (guide 5).
6. **Class orders.** Group orders through a class representative; send the list on WhatsApp (link `/wholesale`).

**Owner input needed (blocking):** which schools you supply, and whether you have their actual lists. Without them, the guide must not name schools or claim to match any school's requirements.

---

## 5. Sterilising and maintaining stainless-steel instruments

- **Slug:** `how-to-sterilise-and-maintain-stainless-steel-dental-instruments`
- **SEO title:** Caring for Stainless-Steel Dental Instruments
- **Search intent:** clinic staff and dental surgery assistants looking for care routines that make instruments last.
- **Target length:** 1,400–1,800 words.

Outline:

1. **Intro.** Care routine determines instrument life more than anything else.
2. **Point of use.** Wipe off debris and keep instruments moist until cleaning; why dried-on material is the main cause of staining.
3. **Cleaning.** Manual cleaning vs ultrasonic cleaning. Use neutral-pH instrument detergent. Open hinged instruments. Use soft brushes, not steel wool.
4. **Rinsing and drying.** Why water quality and thorough drying matter (spotting, staining).
5. **Inspection and lubrication.** Check tips, serrations and hinges. Use instrument lubricant on joints (follow the lubricant maker's instructions).
6. **Packaging and sterilisation.** Pouches and cassettes; open hinges; follow the steriliser manufacturer's cycle. Refer to local guidelines without quoting them unless verified (MOH Malaysia infection-control guidance: link only after we verify the current document).
7. **Storage.**
8. **Troubleshooting table.** Rust-coloured spots, black or brown stains, stiff hinges, blunt tips: likely causes and what to change.
9. **When to replace or sharpen.** Scalers and curettes.

Owner input needed: none. Cite only sources we can link and verify.

---

## 6. Elevators vs luxators

- **Slug:** `dental-elevators-vs-luxators`
- **SEO title:** Dental Elevators vs Luxators: The Differences
- **Search intent:** clinicians and students comparing the two instrument types.
- **Target length:** 1,000–1,300 words.

Outline:

1. **Intro.** Both work alongside forceps, but they are designed differently.
2. **Elevators.** Thicker, rigid blade. Straight patterns (Coupland, Bein, Warwick James, Cryer) and angled/cross-bar patterns. Use the patterns actually listed in the catalogue.
3. **Luxators.** Thin, sharp, tapered blade designed to sever the periodontal ligament. Why the thin blade must not be used as a lever (protects the instrument).
4. **Comparison table.** Blade, handle, typical role, care.
5. **Choosing sizes and patterns.** Blade widths (for example the Coupland in three widths) and straight vs curved.
6. **Care.** Protect the tips in cassettes; the tip is what wears.
7. **Links.** [Elevators & Luxators], Coupland and Bein products, guide 1, Basic Extraction Kit.

Owner input needed: confirm which luxator patterns are stocked before naming them.

---

## 7. Orthodontic pliers guide

- **Slug:** `orthodontic-pliers-guide`
- **SEO title:** Orthodontic Pliers Guide: Types and Uses
- **Search intent:** orthodontists, GPs doing orthodontics, and orthodontic therapists identifying plier types.
- **Target length:** 1,400–1,800 words.

Outline:

1. **Intro.** Plier names vary by maker, so identify pliers by jaw shape.
2. **Wire-bending pliers.** Bird beak, three-prong, Tweed loop, light-wire, Nance, Adams (names as in the catalogue).
3. **Cutters.** Distal end cutters (standard, mini head, safety-hold), hard-wire and ligature cutters. Mention the wire-size limits printed on the product.
4. **Band and bracket pliers.** Band removers, debonding pliers, bracket holders.
5. **Other.** Crimping pliers, Weingart utility pliers, Mathieu needle holders.
6. **What to check.** Jaw alignment, joint type (box joint), tungsten-carbide inserts only where the catalogue says so.
7. **Care.** Lubricate joints; don't cut wire thicker than the plier is rated for.
8. **Links.** [Orthodontic Pliers & Instruments], debonding plier and other seeded products.

Owner input needed: confirm which items have tungsten-carbide tips before mentioning it.

---

## 8. Buying instruments in bulk for a clinic

- **Slug:** `buying-dental-instruments-in-bulk`
- **SEO title:** Buying Dental Instruments in Bulk for a Clinic
- **Search intent:** purchasing managers and group practices.
- **Target length:** 1,000–1,300 words.

Outline:

1. **Intro.** Standardising patterns across chairs and branches.
2. **Build a standard list.** Use catalogue codes and figure numbers so reorders are exact.
3. **How bulk pricing works here.** Tier prices on product pages; quotes for mixed orders. Describe the mechanics only, with no figures unless they are real.
4. **Delivery and lead times.** Stock held in Malaysia (fill in from `site.ts` shipping once known).
5. **Payment and invoicing.** Only once confirmed.
6. **Ordering process.** Enquiry cart → WhatsApp or email; quote; confirmation.
7. **Links.** `/wholesale`, `/catalogue`, kits, guide 3.

**Owner input needed (blocking):** delivery areas and times, payment terms, invoice/PO process, minimum order (if any).
