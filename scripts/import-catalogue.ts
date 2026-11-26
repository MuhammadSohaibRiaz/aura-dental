/**
 * PDF catalogue → review draft.
 *
 *   npm run catalogue:extract            # reads data/catalogue.pdf
 *   npm run catalogue:extract -- path/to/other.pdf
 *
 * Writes (both gitignored):
 *   data/import-draft.json  — the draft the push command reads
 *   data/import-draft.csv   — the same rows for review in Excel / Google Sheets
 *
 * How it works: the PDF's text layer is read with positions. On each page the
 * section heading (e.g. "ROOT ELEVATORS") picks the category, and every product
 * code (786-101, 225-026S, AR-0120) collects the labels printed directly below
 * it in the same column ("Fig. 18", "Upper molars", "Mathieu 14 cm").
 * Nothing here writes to the database. Every row is a suggestion to review:
 * low-confidence rows are flagged and default to include = false.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const ROOT = resolve(__dirname, "..");
const pdfPath = resolve(process.argv[2] ?? join(ROOT, "data/catalogue.pdf"));
const OUT_JSON = join(ROOT, "data/import-draft.json");
const OUT_CSV = join(ROOT, "data/import-draft.csv");

/** Section heading keywords → category slug (scripts/sql/script_010). First match wins. */
const HEADING_RULES: [RegExp, string][] = [
  [/EXTRACT|ROOTS? SPLINTER|ROOT FRAGMENT/, "extraction-forceps"],
  [/ROOT ELEVATOR|^ELEVATORS/, "elevators-luxators"],
  [/RASPATOR|PERIOSTEAL/, "periosteal-elevators"],
  [/RONGEUR|CHISEL|GOUGE|BONE FILE|BONE CURETTE/, "bone-surgery-instruments"],
  [/IMPLANT/, "implant-surgical-instruments"],
  [/PERIODON|SCALER|CURETTE/, "scalers-curettes"],
  [/EXPLORER|PROBE/, "probes-explorers"],
  [/MIRROR|HANDLES REFERENCE/, "mirrors"],
  [/AMALGAM/, "amalgam-instruments"],
  [/EXCAVATOR|CAVITY PREP/, "excavators-cavity-preparation"],
  [/CEMENT SPATULA/, "cement-spatulas"],
  [/FILLING/, "restorative-filling-instruments"],
  [/ORTHODONT|PROSTHET/, "orthodontic-pliers-instruments"],
  [/CROWN/, "crown-prosthetic-instruments"],
  [/NEEDLE HOLDER/, "needle-holders"],
  [/SCISSOR/, "surgical-scissors"],
  [
    /HAEMOSTAT|HEMOSTAT|SPONGE|DRESSING|TISSUE PLIER|COTTON|TOWEL|TONGUE/,
    "tissue-dressing-forceps",
  ],
  [/RETRACTOR|SKIN HOOK/, "retractors"],
  [/SCALPEL/, "scalpel-handles"],
  [/RUBBER DAM/, "rubber-dam-instruments"],
  [/MA ?TRIX/, "matrix-retainers"],
  [/IMPRESSION ?TRAY/, "impression-trays"],
  [/INSTRUMENT ?TRAY/, "instrument-trays"],
  [/SYRINGE|CHIP BLOWER/, "dental-syringes"],
  [/WAX|PLASTER|ALGINATE|ARTICULATOR|MALLET|LABORATORY|SAWS/, "lab-instruments"],
];

const CODE_RE = /^(?:\d{3}-\d{1,4}[A-Z]{0,3}|AR-\d{4})$/;
const FIG_RE = /^Fig\.?\s*(.+)$/i;
const PRICE_RE = /^\d{1,4}[.,]\d{2}$/;
const NOISE_RE = /^(www\.|\+?60\d|Whats ?app|\d{1,3}$|\(\s*\)$)/i;

type Item = { str: string; x: number; y: number; w: number };
type Line = { y: number; items: Item[]; text: string };

export type DraftRow = {
  include: boolean;
  confidence: "high" | "medium" | "low";
  flags: string[];
  code: string;
  figure: string | null;
  labels: string[];
  heading: string;
  categorySlug: string | null;
  pdfPage: number;
  printedPage: number | null;
  /** Price-like number printed near the code; for reference only, never imported as a price. */
  catalogueNumber: string | null;
  proposed: { sku: string; slug: string; name: string; pattern: string | null };
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(And|Of|For|With)\b/g, (m) => m.toLowerCase());

/** Join text fragments that sit on the same baseline with almost no gap ("786-1" + "10"). */
function mergeFragments(items: Item[]): Item[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const out: Item[] = [];
  for (const it of sorted) {
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.y - it.y) < 1.5 && it.x - (prev.x + prev.w) < 2.5 && it.x >= prev.x) {
      prev.str += it.str;
      prev.w = it.x + it.w - prev.x;
    } else out.push({ ...it });
  }
  return out;
}

function toLines(items: Item[]): Line[] {
  const lines: Line[] = [];
  for (const it of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const line = lines.find((l) => Math.abs(l.y - it.y) < 3);
    if (line) line.items.push(it);
    else lines.push({ y: it.y, items: [it], text: "" });
  }
  for (const l of lines)
    l.text = l.items
      .sort((a, b) => a.x - b.x)
      .map((i) => i.str)
      .join(" ")
      .trim();
  return lines;
}

/** Spacing artefacts in the PDF text layer. */
const HEADING_FIXES: [RegExp, string][] = [
  [/ST\s?AINLESS/g, "STAINLESS"],
  [/IMPRESSION\s?TRAYS/g, "IMPRESSION TRAYS"],
  [/INSTRUMENT\s?TRAYS/g, "INSTRUMENT TRAYS"],
  [/MA\s?TRIX/g, "MATRIX"],
  [/TOWEL\s?CLAMPS/g, "TOWEL CLAMPS"],
  [/HOLDING\s?FORCEPS/g, "HOLDING FORCEPS"],
  [/WATER\s?SYRINGES/g, "WATER SYRINGES"],
  [/WAX\s?&/g, "WAX &"],
  [/PROSTHETIES/g, "PROSTHETICS"],
  [/^EXTRACTING/, "EXTRACTION"],
];

function findHeading(lines: Line[]): string {
  for (const l of lines.slice(0, 6)) {
    let t = l.text.replace(/\s+/g, " ").trim();
    // Judge case on the part before any bracket: "EXTRACTING FORCEPS (English Pattern)".
    const head = t.split("(")[0]!.trim();
    const letters = head.replace(/[^A-Za-z]/g, "");
    if (letters.length >= 5 && !NOISE_RE.test(t) && letters === letters.toUpperCase()) {
      for (const [re, to] of HEADING_FIXES) t = t.replace(re, to);
      return t.replace(/\s*,\s*$/, "");
    }
  }
  return "";
}

async function extract(): Promise<DraftRow[]> {
  const data = new Uint8Array(readFileSync(pdfPath));
  const doc = await getDocument({ data, useSystemFonts: true, verbosity: 0 }).promise;
  const rows: DraftRow[] = [];
  let lastHeading = "";

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const raw: Item[] = content.items.flatMap((i) =>
      "str" in i && i.str.trim()
        ? [{ str: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width }]
        : [],
    );
    const items = mergeFragments(raw).map((i) => ({
      ...i,
      str: i.str.replace(/\s+/g, " ").trim(),
    }));
    const lines = toLines(items);
    const heading = findHeading(lines) || lastHeading;
    lastHeading = heading;
    const categorySlug = HEADING_RULES.find(([re]) => re.test(heading.toUpperCase()))?.[1] ?? null;
    const printed = lines.map((l) => l.text).find((t) => /^\d{1,3}$/.test(t));

    const codes = items.filter((i) => CODE_RE.test(i.str.replace(/\s+/g, "")));
    for (const c of codes) {
      const code = c.str.replace(/\s+/g, "");
      const cx = c.x + c.w / 2;
      // Labels: same column (centre within 48pt), directly below (within 70pt), not another code.
      const below = items
        .filter((i) => i !== c && !CODE_RE.test(i.str.replace(/\s+/g, "")))
        .filter((i) => Math.abs(i.x + i.w / 2 - cx) < 48 && c.y - i.y > 1 && c.y - i.y < 70)
        .filter((i) => !NOISE_RE.test(i.str))
        .sort((a, b) => b.y - a.y || a.x - b.x);
      const fig = below.find((i) => FIG_RE.test(i.str));
      const price = below.find((i) => PRICE_RE.test(i.str));
      const labels = below
        .filter((i) => i !== fig && i !== price)
        .map((i) => i.str)
        .filter((s) => s.length > 1)
        .slice(0, 4);
      const figure = fig ? `Fig. ${fig.str.match(FIG_RE)![1]!.trim()}` : null;

      const flags: string[] = [];
      if (!categorySlug) flags.push("no-category");
      if (!figure && labels.length === 0) flags.push("no-label");
      if (price) flags.push("price-in-catalogue");
      if (code.startsWith("AR-")) flags.push("clinic-set-code");
      if (figure && !/[A-Za-z0-9]/.test(figure.slice(4))) flags.push("check-figure");

      const base = titleCase(heading.replace(/\(.*?\)/g, "").split(/[,;]/)[0] ?? "Instrument");
      // Short labels only (pattern names, sizes); long descriptive sentences stay in "labels".
      const short = labels.filter((l) => l.split(" ").length <= 4 && !/[.:]$/.test(l)).slice(0, 2);
      const base2 = base.replace(/^Stainless Steel /, "");
      const nameParts = [base2, figure, short.join(" ")].filter(Boolean);
      const name = nameParts.join(" ").replace(/\s+/g, " ").trim();
      const confidence: DraftRow["confidence"] =
        flags.includes("no-category") ||
        flags.includes("no-label") ||
        flags.includes("check-figure")
          ? "low"
          : figure || labels.length >= 1
            ? "high"
            : "medium";

      rows.push({
        include: confidence !== "low",
        confidence,
        flags,
        code,
        figure,
        labels,
        heading,
        categorySlug,
        pdfPage: p,
        printedPage: printed ? Number(printed) : null,
        catalogueNumber: price?.str ?? null,
        proposed: { sku: code, slug: "", name, pattern: figure ?? labels[0] ?? null },
      });
    }
  }

  // Same code printed twice (e.g. upper and lower trays): keep one row, merge labels.
  const byCode = new Map<string, DraftRow>();
  for (const r of rows) {
    const prev = byCode.get(r.code);
    if (!prev) byCode.set(r.code, r);
    else {
      prev.labels = [...new Set([...prev.labels, ...r.labels])].slice(0, 6);
      if (!prev.flags.includes("duplicate-code")) prev.flags.push("duplicate-code");
    }
  }

  // Unique slugs.
  const used = new Set<string>();
  const result = [...byCode.values()];
  for (const r of result) {
    let slug = slugify(r.proposed.name) || slugify(r.code);
    if (used.has(slug)) slug = `${slug}-${slugify(r.code)}`;
    used.add(slug);
    r.proposed.slug = slug;
  }
  return result;
}

const csvCell = (v: unknown) => {
  const s = Array.isArray(v) ? v.join(" | ") : v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function main() {
  const rows = await extract();
  mkdirSync(dirname(OUT_JSON), { recursive: true });
  writeFileSync(
    OUT_JSON,
    JSON.stringify({ source: pdfPath, generatedAt: new Date().toISOString(), rows }, null, 2),
  );
  const header = [
    "include",
    "confidence",
    "flags",
    "sku",
    "slug",
    "name",
    "pattern",
    "category_slug",
    "figure",
    "labels",
    "heading",
    "pdf_page",
    "printed_page",
    "catalogue_number",
  ];
  writeFileSync(
    OUT_CSV,
    [
      header.join(","),
      ...rows.map((r) =>
        [
          r.include ? "yes" : "no",
          r.confidence,
          r.flags,
          r.proposed.sku,
          r.proposed.slug,
          r.proposed.name,
          r.proposed.pattern,
          r.categorySlug,
          r.figure,
          r.labels,
          r.heading,
          r.pdfPage,
          r.printedPage,
          r.catalogueNumber,
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\n") + "\n",
  );

  const count = (f: (r: DraftRow) => boolean) => rows.filter(f).length;
  console.log(`Extracted ${rows.length} product codes from ${pdfPath}`);
  console.log(
    `  high: ${count((r) => r.confidence === "high")}  medium: ${count((r) => r.confidence === "medium")}  low: ${count((r) => r.confidence === "low")}`,
  );
  console.log(
    `  no category: ${count((r) => !r.categorySlug)}  duplicate codes merged: ${count((r) => r.flags.includes("duplicate-code"))}`,
  );
  console.log(`Wrote ${OUT_JSON}\n      ${OUT_CSV}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
