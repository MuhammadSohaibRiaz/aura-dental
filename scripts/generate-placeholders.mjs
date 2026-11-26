// Generates public/placeholders/<category-slug>.svg + default.svg.
// Clean line-art per instrument family with the category name. Run after
// adding categories:  node scripts/generate-placeholders.mjs
// Categories are read from src/config/navigation.ts (fallbackCategories).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const navSrc = readFileSync(join(root, "src/config/navigation.ts"), "utf8");
const categories = [...navSrc.matchAll(/\{ name: "([^"]+)", slug: "([^"]+)" \}/g)].map((m) => ({
  name: m[1],
  slug: m[2],
}));

const STROKE = "#8a94a0";
const ACCENT = "#0c5e63";

// Each motif is drawn in a 400x400 box centred at (400, 330).
const motifs = {
  forceps: `
    <path d="M330 520 C340 440 360 380 390 320 L400 250 M470 520 C460 440 440 380 410 320 L400 250"/>
    <path d="M390 320 C372 270 372 210 392 160 M410 320 C428 270 428 210 408 160"/>
    <circle cx="400" cy="300" r="9" fill="${ACCENT}" stroke="none"/>`,
  plier: `
    <path d="M335 520 C345 450 365 395 392 345 M465 520 C455 450 435 395 408 345"/>
    <rect x="384" y="318" width="32" height="34" rx="6"/>
    <path d="M392 318 L388 200 Q400 178 412 200 L408 318"/>
    <circle cx="400" cy="335" r="6" fill="${ACCENT}" stroke="none"/>`,
  scissors: `
    <circle cx="345" cy="480" r="38"/><circle cx="455" cy="480" r="38"/>
    <path d="M370 452 L428 210 M430 452 L372 210"/>
    <circle cx="400" cy="335" r="7" fill="${ACCENT}" stroke="none"/>`,
  needleholder: `
    <circle cx="345" cy="490" r="34"/><circle cx="455" cy="490" r="34"/>
    <path d="M368 462 L396 330 L392 200 M432 462 L404 330 L408 200"/>
    <path d="M372 420 h56 M376 405 h48" stroke="${ACCENT}"/>
    <circle cx="400" cy="335" r="7" fill="${ACCENT}" stroke="none"/>`,
  elevator: `
    <rect x="370" y="360" width="60" height="170" rx="28"/>
    <path d="M385 400 h30 M385 430 h30 M385 460 h30" stroke-width="5"/>
    <path d="M400 360 V215"/>
    <path d="M388 215 Q400 165 412 215 Z" fill="${ACCENT}" stroke="${ACCENT}"/>`,
  probe: `
    <rect x="384" y="250" width="32" height="200" rx="16"/>
    <path d="M400 250 V185 Q400 150 425 145"/>
    <path d="M400 450 V505 Q400 540 375 545"/>
    <path d="M425 145 q12 -3 14 -14" stroke="${ACCENT}"/>
    <path d="M375 545 q-12 3 -14 14" stroke="${ACCENT}"/>`,
  mirror: `
    <rect x="388" y="300" width="24" height="230" rx="12"/>
    <path d="M400 300 V225"/>
    <circle cx="400" cy="185" r="42"/>
    <circle cx="400" cy="185" r="30" stroke="${ACCENT}" stroke-width="4"/>`,
  tray: `
    <path d="M300 230 C300 390 500 390 500 230" />
    <path d="M330 230 C330 350 470 350 470 230" />
    <path d="M300 230 h30 M470 230 h30"/>
    <path d="M400 355 V500 h-34 h68" />
    <g fill="${ACCENT}" stroke="none">
      <circle cx="318" cy="270" r="5"/><circle cx="330" cy="305" r="5"/><circle cx="350" cy="335" r="5"/>
      <circle cx="482" cy="270" r="5"/><circle cx="470" cy="305" r="5"/><circle cx="450" cy="335" r="5"/>
      <circle cx="400" cy="352" r="5"/>
    </g>`,
  syringe: `
    <rect x="370" y="250" width="60" height="190" rx="8"/>
    <path d="M370 300 h60 M370 350 h60 M370 400 h60" stroke-width="4"/>
    <path d="M400 250 V170" stroke="${ACCENT}"/>
    <path d="M400 440 V520 M360 520 h80 M350 455 h100"/>`,
  spatula: `
    <rect x="388" y="330" width="24" height="200" rx="12"/>
    <path d="M400 330 V270"/>
    <path d="M384 270 Q378 180 400 150 Q422 180 416 270 Z" stroke="${ACCENT}"/>`,
  scalpel: `
    <rect x="386" y="300" width="28" height="230" rx="6"/>
    <path d="M392 330 h16 M392 350 h16 M392 370 h16" stroke-width="4"/>
    <path d="M400 300 V240"/>
    <path d="M390 240 L410 240 L404 160 Q392 190 390 240 Z" stroke="${ACCENT}"/>`,
  default: `
    <path d="M335 200 C335 160 375 150 400 175 C425 150 465 160 465 200 C465 260 450 300 440 360 C432 410 420 470 405 470 C392 470 395 400 400 380 C405 400 408 470 395 470 C380 470 368 410 360 360 C350 300 335 260 335 200 Z"/>`,
};

const motifFor = {
  "extraction-forceps": "forceps",
  "tissue-dressing-forceps": "forceps",
  "elevators-luxators": "elevator",
  "periosteal-elevators": "elevator",
  "bone-surgery-instruments": "plier",
  "implant-surgical-instruments": "elevator",
  "scalers-curettes": "probe",
  "probes-explorers": "probe",
  "excavators-cavity-preparation": "probe",
  mirrors: "mirror",
  "restorative-filling-instruments": "spatula",
  "amalgam-instruments": "spatula",
  "cement-spatulas": "spatula",
  "lab-instruments": "spatula",
  "orthodontic-pliers-instruments": "plier",
  "crown-prosthetic-instruments": "plier",
  "rubber-dam-instruments": "plier",
  "matrix-retainers": "plier",
  "needle-holders": "needleholder",
  "surgical-scissors": "scissors",
  retractors: "elevator",
  "scalpel-handles": "scalpel",
  "impression-trays": "tray",
  "instrument-trays": "tray",
  "dental-syringes": "syringe",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text, max = 26) {
  const words = text.split(" ");
  const lines = [""];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + " " + w).trim().length > max && cur) lines.push(w);
    else lines[lines.length - 1] = (cur + " " + w).trim();
  }
  return lines.slice(0, 3);
}

function svg(title, motif) {
  const lines = wrap(title);
  const startY = 640 - (lines.length - 1) * 22;
  const text = lines
    .map(
      (l, i) =>
        `<text x="400" y="${startY + i * 44}" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="34" font-weight="600" fill="#3b424b">${esc(l)}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="${esc(title)} (photo coming soon)">
<rect width="800" height="800" fill="#f7f8f9"/>
<rect x="24" y="24" width="752" height="752" rx="28" fill="#ffffff" stroke="#e5e8eb" stroke-width="2"/>
<g fill="none" stroke="${STROKE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${motif}</g>
${text}
<text x="400" y="736" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="22" fill="#687280">Photo coming soon</text>
</svg>
`;
}

const outDir = join(root, "public/placeholders");
mkdirSync(outDir, { recursive: true });
for (const c of categories) {
  writeFileSync(join(outDir, `${c.slug}.svg`), svg(c.name, motifs[motifFor[c.slug] ?? "default"]));
}
writeFileSync(join(outDir, "default.svg"), svg("Dental instrument", motifs.default));
console.log(`Wrote ${categories.length + 1} placeholders to public/placeholders/`);
