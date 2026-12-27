/**
 * SEO + structured data check over the prerendered HTML of a production build.
 *
 *   npm run build && npm run seo:check
 *
 * For every public page in .next/server/app it checks:
 *  - each <script type="application/ld+json"> parses and has @context/@type;
 *  - required fields per type (Product, Offer/AggregateOffer, BreadcrumbList,
 *    ItemList, FAQPage, Organization, WebSite); no rating/review markup;
 *  - <title> ≤ 60 chars and unique, meta description 140–160 (warning),
 *    self canonical on indexable pages, exactly one <h1>.
 * Writes docs/seo-report.md and exits 1 on errors (warnings don't fail).
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const ROOT = resolve(__dirname, "..");
const APP = join(ROOT, ".next/server/app");
const SKIP = [
  /(^|\/)_(\/|$)/,
  /^admin/,
  /^_not-found/,
  /^_global-error/,
  /^api\//,
  /\[.*\]/,
  /^cart/,
  /^search/,
];

type Page = {
  path: string;
  title: string;
  description: string;
  canonical: string | null;
  robots: string | null;
  h1: number;
  ogImage: boolean;
  types: string[];
  errors: string[];
  warnings: string[];
};

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

/** Prerendered redirects (hidden products, empty categories) have no page to check. */
function isRedirect(htmlFile: string): boolean {
  const meta = htmlFile.replace(/\.html$/, ".meta");
  if (!existsSync(meta)) return false;
  const { status } = JSON.parse(readFileSync(meta, "utf8")) as { status?: number };
  return status !== undefined && status >= 300 && status < 400;
}

const attr = (html: string, re: RegExp) => html.match(re)?.[1]?.replace(/&amp;/g, "&") ?? null;
const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

type Ld = Record<string, unknown>;
const has = (o: Ld, k: string) => o[k] !== undefined && o[k] !== null && o[k] !== "";

function checkLd(ld: Ld, errors: string[], where: string) {
  const type = ld["@type"];
  const types = Array.isArray(type) ? (type as string[]) : [String(type)];
  if (!has(ld, "@context")) errors.push(`${where}: missing @context`);
  if (!type) errors.push(`${where}: missing @type`);
  if ("aggregateRating" in ld || "review" in ld)
    errors.push(`${where}: rating/review markup is not allowed`);

  const need = (keys: string[]) =>
    keys
      .filter((k) => !has(ld, k))
      .forEach((k) => errors.push(`${where} ${types.join("/")}: missing ${k}`));

  if (types.includes("Product")) {
    need(["name", "brand", "url", "description"]);
    const offers = ld.offers as Ld | undefined;
    if (offers) {
      const list =
        offers["@type"] === "AggregateOffer" ? ((offers.offers as Ld[]) ?? []) : [offers];
      if (offers["@type"] === "AggregateOffer") {
        for (const k of ["lowPrice", "highPrice", "priceCurrency", "offerCount"])
          if (!has(offers, k)) errors.push(`${where} AggregateOffer: missing ${k}`);
      }
      for (const o of list) {
        for (const k of [
          "price",
          "priceCurrency",
          "availability",
          "url",
          "priceValidUntil",
          "itemCondition",
        ])
          if (!has(o, k)) errors.push(`${where} Offer: missing ${k}`);
        if (o.priceCurrency && o.priceCurrency !== "MYR")
          errors.push(`${where} Offer: currency must be MYR`);
        if (o.price !== undefined && !/^\d+(\.\d{2})$/.test(String(o.price)))
          errors.push(`${where} Offer: price must look like 12.50`);
      }
    }
  }
  if (types.includes("BreadcrumbList")) {
    const items = (ld.itemListElement as Ld[]) ?? [];
    if (!items.length) errors.push(`${where} BreadcrumbList: empty`);
    items.forEach((it, i) => {
      if (it.position !== i + 1)
        errors.push(`${where} BreadcrumbList: position ${i + 1} out of order`);
      if (!has(it, "name")) errors.push(`${where} BreadcrumbList: item ${i + 1} missing name`);
      if (i < items.length - 1 && !has(it, "item"))
        errors.push(`${where} BreadcrumbList: item ${i + 1} missing URL`);
    });
  }
  if (types.includes("ItemList") && !((ld.itemListElement as unknown[]) ?? []).length)
    errors.push(`${where} ItemList: empty`);
  if (types.includes("FAQPage") && !((ld.mainEntity as unknown[]) ?? []).length)
    errors.push(`${where} FAQPage: no questions`);
  if (types.includes("Organization")) need(["name", "url", "logo"]);
  if (types.includes("WebSite")) need(["name", "url", "potentialAction"]);
}

const pages: Page[] = [];
for (const file of walk(APP)) {
  const rel = relative(APP, file)
    .split(sep)
    .join("/")
    .replace(/\.html$/, "");
  if (SKIP.some((re) => re.test(rel))) continue;
  if (isRedirect(file)) continue;
  const html = readFileSync(file, "utf8");
  const path = rel === "index" ? "/" : `/${rel}`;
  const errors: string[] = [];
  const warnings: string[] = [];

  const title = decode(attr(html, /<title>([^<]*)<\/title>/) ?? "");
  const description = decode(attr(html, /<meta name="description" content="([^"]*)"/) ?? "");
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = attr(html, /<meta name="robots" content="([^"]*)"/);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const ogImage = /<meta property="og:image"/.test(html);
  const noindex = /noindex/.test(robots ?? "");

  const types: string[] = [];
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  blocks.forEach((m, i) => {
    try {
      const ld = JSON.parse(m[1]!) as Ld;
      const t = ld["@type"];
      types.push(...(Array.isArray(t) ? (t as string[]) : [String(t)]));
      checkLd(ld, errors, `JSON-LD #${i + 1}`);
    } catch (e) {
      errors.push(`JSON-LD #${i + 1} does not parse: ${(e as Error).message}`);
    }
  });

  if (!title) errors.push("missing <title>");
  else if (title.length > 60) warnings.push(`title is ${title.length} chars (max 60)`);
  if (!description) errors.push("missing meta description");
  else if (!noindex && (description.length < 140 || description.length > 160))
    warnings.push(`description is ${description.length} chars (aim 140–160)`);
  if (!noindex && !canonical) errors.push("indexable page without canonical");
  if (canonical && !noindex && !canonical.replace(/\/$/, "").endsWith(path === "/" ? "" : path))
    errors.push(`canonical ${canonical} is not self-referencing`);
  if (h1 !== 1) errors.push(`${h1} <h1> elements (need exactly 1)`);
  if (!types.includes("Organization")) errors.push("missing Organization JSON-LD");

  pages.push({ path, title, description, canonical, robots, h1, ogImage, types, errors, warnings });
}

// Unique titles / descriptions across indexable pages.
const indexable = pages.filter((p) => !/noindex/.test(p.robots ?? ""));
for (const key of ["title", "description"] as const) {
  const seen = new Map<string, string>();
  for (const p of indexable) {
    const v = p[key];
    if (!v) continue;
    if (seen.has(v)) p.errors.push(`duplicate ${key} (also on ${seen.get(v)})`);
    else seen.set(v, p.path);
  }
}

pages.sort((a, b) => a.path.localeCompare(b.path));
const errorCount = pages.reduce((n, p) => n + p.errors.length, 0);
const warnCount = pages.reduce((n, p) => n + p.warnings.length, 0);

const cellText = (s: string) => s.replace(/\|/g, "\\|");
const report = [
  "# SEO report",
  "",
  `Generated by \`npm run seo:check\` from the production build (${pages.length} public pages; cart, search and admin are excluded).`,
  "",
  `**${errorCount} errors, ${warnCount} warnings.** Errors fail the check; warnings are length guidance.`,
  "",
  "| Page | Title (chars) | Description chars | Index | JSON-LD | Issues |",
  "| --- | --- | --- | --- | --- | --- |",
  ...pages.map((p) =>
    [
      `\`${p.path}\``,
      `${cellText(p.title)} (${p.title.length})`,
      String(p.description.length),
      /noindex/.test(p.robots ?? "") ? "noindex" : "index",
      [...new Set(p.types)].join(", "),
      [...p.errors.map((e) => `❌ ${e}`), ...p.warnings.map((w) => `⚠️ ${w}`)]
        .map(cellText)
        .join("<br>") || "✓",
    ]
      .join(" | ")
      .replace(/^/, "| ")
      .replace(/$/, " |"),
  ),
  "",
].join("\n");
writeFileSync(join(ROOT, "docs/seo-report.md"), report);

console.log(
  `Checked ${pages.length} pages: ${errorCount} errors, ${warnCount} warnings → docs/seo-report.md`,
);
for (const p of pages) for (const e of p.errors) console.log(`  ✗ ${p.path}: ${e}`);
process.exit(errorCount ? 1 : 0);
