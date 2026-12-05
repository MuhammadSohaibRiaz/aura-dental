/**
 * Renders docs/handbook/owner-handbook.html to
 * docs/handbook/Aura9-Website-Owner-Handbook.pdf (A4, page numbers).
 *
 *   node scripts/render-handbook.mjs
 */
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const src = join(process.cwd(), "docs", "handbook", "owner-handbook.html");
const out = join(process.cwd(), "docs", "handbook", "Aura9-Website-Owner-Handbook.pdf");

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(src).href, { waitUntil: "networkidle" });
await page.pdf({
  path: out,
  format: "A4",
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate:
    '<div style="width:100%;font-size:8px;color:#687280;padding:0 16mm;display:flex;justify-content:space-between;font-family:Segoe UI,Arial,sans-serif"><span>Aura9 Malaysia · Website owner handbook</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  margin: { top: "16mm", bottom: "18mm", left: "16mm", right: "16mm" },
});
await browser.close();
console.log(`Wrote ${out}`);
