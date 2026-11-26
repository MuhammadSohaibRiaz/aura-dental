/**
 * Push the reviewed catalogue draft into Supabase as UNPUBLISHED products.
 *
 *   npm run catalogue:push                       # dry run: shows what would happen
 *   npm run catalogue:push -- --yes              # actually insert
 *   npm run catalogue:push -- --csv --yes        # read data/import-draft.csv instead (after editing it)
 *
 * Rules:
 *  * Only rows with include = yes/true and a category are pushed.
 *  * Existing rows are NEVER changed: a row is skipped when its SKU already
 *    exists as a product or variant SKU, or its slug already exists.
 *  * Inserted products are unpublished, have no price ("Request quote") and no
 *    copy; publish them from the admin portal once prices and text are ready.
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 * and scripts 001-011 applied.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { realtimeOptions } from "../src/lib/supabase/realtime-transport";
import type { Database } from "../src/lib/supabase/types";

const ROOT = resolve(__dirname, "..");
if (existsSync(join(ROOT, ".env.local"))) process.loadEnvFile(join(ROOT, ".env.local"));

const args = new Set(process.argv.slice(2));
const WRITE = args.has("--yes");
const FROM_CSV = args.has("--csv");

type PushRow = {
  include: boolean;
  sku: string;
  slug: string;
  name: string;
  pattern: string | null;
  categorySlug: string | null;
  pdfPage: number;
  printedPage: number | null;
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell);
    rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else cell += ch;
  }
  if (cell || row.length) endRow();
  return rows.filter((r) => r.some((c) => c.trim()));
}

function loadRows(): PushRow[] {
  if (FROM_CSV) {
    const [header, ...body] = parseCsv(readFileSync(join(ROOT, "data/import-draft.csv"), "utf8"));
    const col = (name: string) => header!.indexOf(name);
    return body.map((r) => ({
      include: /^(yes|y|true|1)$/i.test(r[col("include")] ?? ""),
      sku: (r[col("sku")] ?? "").trim(),
      slug: (r[col("slug")] ?? "").trim(),
      name: (r[col("name")] ?? "").trim(),
      pattern: (r[col("pattern")] ?? "").trim() || null,
      categorySlug: (r[col("category_slug")] ?? "").trim() || null,
      pdfPage: Number(r[col("pdf_page")]) || 0,
      printedPage: Number(r[col("printed_page")]) || null,
    }));
  }
  const draft = JSON.parse(readFileSync(join(ROOT, "data/import-draft.json"), "utf8")) as {
    rows: {
      include: boolean;
      categorySlug: string | null;
      pdfPage: number;
      printedPage: number | null;
      proposed: { sku: string; slug: string; name: string; pattern: string | null };
    }[];
  };
  return draft.rows.map((r) => ({
    include: r.include,
    sku: r.proposed.sku,
    slug: r.proposed.slug,
    name: r.proposed.name,
    pattern: r.proposed.pattern,
    categorySlug: r.categorySlug,
    pdfPage: r.pdfPage,
    printedPage: r.printedPage,
  }));
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false },
    realtime: realtimeOptions,
  });

  const rows = loadRows();
  const { data: cats, error: catErr } = await db.from("categories").select("id, slug");
  if (catErr)
    throw new Error(`Reading categories failed (are scripts 001-010 applied?): ${catErr.message}`);
  const catId = new Map((cats ?? []).map((c) => [c.slug, c.id]));

  const existingSkus = new Set<string>();
  const existingSlugs = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("products")
      .select("sku, slug")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    data.forEach((p) => (existingSkus.add(p.sku), existingSlugs.add(p.slug)));
    if (data.length < 1000) break;
  }
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("product_variants")
      .select("sku")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    data.forEach((v) => existingSkus.add(v.sku));
    if (data.length < 1000) break;
  }

  const skipped = { excluded: 0, noCategory: 0, existing: 0, invalid: 0 };
  const toInsert: Database["public"]["Tables"]["products"]["Insert"][] = [];
  for (const r of rows) {
    if (!r.include) {
      skipped.excluded++;
      continue;
    }
    const categoryId = r.categorySlug ? catId.get(r.categorySlug) : undefined;
    if (!categoryId) {
      skipped.noCategory++;
      continue;
    }
    if (!r.sku || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug) || r.name.length < 2) {
      skipped.invalid++;
      continue;
    }
    if (existingSkus.has(r.sku) || existingSlugs.has(r.slug)) {
      skipped.existing++;
      continue;
    }
    existingSkus.add(r.sku);
    existingSlugs.add(r.slug);
    toInsert.push({
      slug: r.slug,
      sku: r.sku,
      name: r.name.slice(0, 160),
      pattern: r.pattern,
      category_id: categoryId,
      is_published: false,
      synonyms: [r.sku, ...(r.pattern ? [r.pattern] : [])],
      source_ref: `import: catalogue page ${r.printedPage ?? "?"} (pdf p.${r.pdfPage})`,
    });
  }

  console.log(`Rows in draft: ${rows.length}`);
  console.log(`To insert (unpublished): ${toInsert.length}`);
  console.log(
    `Skipped: ${skipped.excluded} excluded, ${skipped.noCategory} no category, ${skipped.existing} already exist, ${skipped.invalid} invalid`,
  );

  if (!WRITE) {
    console.log("\nDry run only. Re-run with --yes to insert.");
    return;
  }
  for (let i = 0; i < toInsert.length; i += 200) {
    const batch = toInsert.slice(i, i + 200);
    const { error } = await db.from("products").insert(batch);
    if (error) throw new Error(`Insert failed at batch ${i / 200 + 1}: ${error.message}`);
    console.log(`Inserted ${Math.min(i + 200, toInsert.length)} / ${toInsert.length}`);
  }
  console.log("Done. Products are unpublished; review and publish them in the admin portal.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
