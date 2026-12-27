// Exports the catalogue tables to JSON (no admin users, enquiries or keys).
// Usage: node --env-file=.env.local scripts/backup-catalogue.mjs backups/<folder>
import { mkdirSync, writeFileSync } from "node:fs";

const out = process.argv[2];
if (!out) throw new Error("Pass an output folder");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const TABLES = [
  "categories",
  "products",
  "product_variants",
  "product_images",
  "bulk_price_tiers",
  "kits",
  "kit_items",
  "kit_images",
  "promotions",
  "redirects",
];
mkdirSync(out, { recursive: true });
for (const table of TABLES) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*&order=id`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "count=exact" },
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
  const rows = await res.json();
  const total = Number(res.headers.get("content-range")?.split("/")[1]);
  if (total !== rows.length) throw new Error(`${table}: got ${rows.length} of ${total}`);
  writeFileSync(`${out}/${table}.json`, JSON.stringify(rows, null, 2) + "\n");
  console.log(table, rows.length);
}
