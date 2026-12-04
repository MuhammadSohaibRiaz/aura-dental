/**
 * Builds scripts/sql/script_014_content_category_copy.sql from the versioned
 * copy in content/category-copy/*.json (intro, buying guide, FAQs per category).
 *
 *   npm run content:category-sql
 *
 * Validates the copy first (all seeded categories present, intro 150–250
 * words, 3–6 FAQs, no TODO markers). The generated SQL only fills empty
 * fields, so text edited in the admin is never overwritten.
 * Never regenerate a script the owner has already applied: write a new one.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fallbackCategories } from "../src/config/navigation";

type Copy = {
  slug: string;
  intro: string;
  buying_guide: string;
  faqs: { question: string; answer: string }[];
};

const dir = join(process.cwd(), "content", "category-copy");
const copy: Copy[] = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Copy[]);

const words = (s: string) => s.trim().split(/\s+/).length;
const errors: string[] = [];
const known = new Set(fallbackCategories.map((c) => c.slug));
const seen = new Set<string>();

for (const c of copy) {
  if (!known.has(c.slug)) errors.push(`${c.slug}: not a seeded category`);
  if (seen.has(c.slug)) errors.push(`${c.slug}: duplicate`);
  seen.add(c.slug);
  const w = words(c.intro);
  if (w < 150 || w > 250) errors.push(`${c.slug}: intro has ${w} words (150–250)`);
  if (c.faqs.length < 3 || c.faqs.length > 6) errors.push(`${c.slug}: ${c.faqs.length} FAQs (3–6)`);
  const all = [c.intro, c.buying_guide, ...c.faqs.flatMap((f) => [f.question, f.answer])].join(" ");
  if (/TODO/i.test(all)) errors.push(`${c.slug}: contains TODO`);
  if (/\$cc\$/.test(all)) errors.push(`${c.slug}: contains the SQL quote tag $cc$`);
}
for (const s of known) if (!seen.has(s)) errors.push(`${s}: missing copy`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

// Dollar quoting keeps apostrophes and quotes intact.
const q = (s: string) => `$cc$${s}$cc$`;
const values = copy
  .map(
    (c) =>
      `  (${q(c.slug)},\n   ${q(c.intro)},\n   ${q(c.buying_guide)},\n   ${q(JSON.stringify(c.faqs))}::jsonb)`,
  )
  .join(",\n");

const sql = `-- =============================================================================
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
${values};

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
       array_length(regexp_split_to_array(btrim(intro), '\\s+'), 1) as intro_words,
       jsonb_array_length(faqs) as faqs
from public.categories
order by sort_order, slug;
`;

const out = join(process.cwd(), "scripts", "sql", "script_014_content_category_copy.sql");
writeFileSync(out, sql);
console.log(`Wrote ${out} (${copy.length} categories)`);
for (const c of copy)
  console.log(`  ${c.slug}: intro ${words(c.intro)} words, ${c.faqs.length} FAQs`);
