/**
 * Launch check: crawls a running site and reports broken links, redirect
 * chains, crawl rules and host redirects.
 *
 *   npm run launch:check                          # NEXT_PUBLIC_SITE_URL
 *   npm run launch:check -- https://aura-dental-3j7j.vercel.app
 *
 * Checks:
 *  - robots.txt and every sitemap respond 200 and point at this host;
 *  - every sitemap URL returns 200 directly (no redirect), is indexable
 *    (no noindex meta or X-Robots-Tag) and has a self-referencing canonical;
 *  - every internal link found on those pages resolves to 200 without a
 *    redirect (no 4xx/5xx, no chains);
 *  - feeds respond; an unknown URL returns 404; a trailing slash redirects
 *    in one hop; on a custom domain, http→https and www→apex are one-hop 301/308s.
 * Writes docs/launch-report.md and exits 1 on errors.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const base = new URL(process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100")
  .origin;
const host = new URL(base).host;
const customDomain = !/vercel\.app$|localhost|127\.0\.0\.1/.test(host);

const errors: string[] = [];
const warnings: string[] = [];
const notes: string[] = [];

type Res = { status: number; location: string | null; body: string; robots: string | null };
const cache = new Map<string, Promise<Res>>();

function fetchOnce(url: string, withBody = true): Promise<Res> {
  const key = `${withBody}:${url}`;
  let p = cache.get(key);
  if (!p) {
    p = (async () => {
      for (let attempt = 0; ; attempt++) {
        try {
          const r = await fetch(url, {
            redirect: "manual",
            headers: { "user-agent": "aura9-launch-check" },
          });
          const body = withBody && r.status === 200 ? await r.text() : "";
          return {
            status: r.status,
            location: r.headers.get("location"),
            body,
            robots: r.headers.get("x-robots-tag"),
          };
        } catch (e) {
          if (attempt >= 2) return { status: 0, location: null, body: String(e), robots: null };
        }
      }
    })();
    cache.set(key, p);
  }
  return p;
}

async function pool<T>(items: T[], n: number, fn: (t: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (queue.length) await fn(queue.shift()!);
    }),
  );
}

const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
const attr = (html: string, re: RegExp) => html.match(re)?.[1] ?? null;

async function main() {
  // robots.txt
  const robots = await fetchOnce(`${base}/robots.txt`);
  if (robots.status !== 200) errors.push(`robots.txt → ${robots.status}`);
  else if (!robots.body.includes(`Sitemap: ${base}/sitemap.xml`))
    errors.push(`robots.txt does not point at ${base}/sitemap.xml (is NEXT_PUBLIC_SITE_URL set?)`);

  // Sitemaps
  const index = await fetchOnce(`${base}/sitemap.xml`);
  if (index.status !== 200) {
    errors.push(`sitemap.xml → ${index.status}`);
  }
  const pages: string[] = [];
  for (const map of locs(index.body)) {
    if (!map.startsWith(base)) errors.push(`sitemap index lists ${map} (wrong host)`);
    const r = await fetchOnce(map.replace(/^https?:\/\/[^/]+/, base));
    if (r.status !== 200) errors.push(`${map} → ${r.status}`);
    pages.push(...locs(r.body));
  }
  notes.push(`${pages.length} URLs in sitemaps`);

  // Each sitemap page + the internal links on it.
  const links = new Map<string, Set<string>>(); // target path → pages linking to it
  await pool(pages, 6, async (loc) => {
    const url = loc.replace(/^https?:\/\/[^/]+/, base);
    const path = new URL(url).pathname;
    const r = await fetchOnce(url);
    if (r.status !== 200) {
      errors.push(`sitemap URL ${path} → ${r.status}${r.location ? ` → ${r.location}` : ""}`);
      return;
    }
    const metaRobots = attr(r.body, /<meta name="robots" content="([^"]+)"/);
    if (/noindex/.test(metaRobots ?? "") || /noindex/.test(r.robots ?? ""))
      errors.push(`sitemap URL ${path} is noindex`);
    const canonical = attr(r.body, /<link rel="canonical" href="([^"]+)"/);
    if (!canonical) errors.push(`${path}: no canonical`);
    else if (new URL(canonical, base).pathname !== path)
      errors.push(`${path}: canonical points at ${canonical}`);
    for (const m of r.body.matchAll(/<a [^>]*href="([^"#]+)/g)) {
      const href = m[1]!.replace(/&amp;/g, "&");
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      if (!links.has(href)) links.set(href, new Set());
      links.get(href)!.add(path);
    }
  });

  // Internal links must resolve to 200 without redirects. robots-disallowed
  // pages (cart, search) are still checked: users follow them.
  await pool([...links.keys()], 6, async (href) => {
    const r = await fetchOnce(`${base}${href}`, false);
    const from = [...links.get(href)!].slice(0, 3).join(", ");
    if (r.status >= 300 && r.status < 400)
      errors.push(`link ${href} redirects (${r.status} → ${r.location}); linked from ${from}`);
    else if (r.status !== 200)
      errors.push(`broken link ${href} → ${r.status}; linked from ${from}`);
  });
  notes.push(`${links.size} unique internal links checked`);

  // Feeds and other endpoints.
  for (const p of [
    "/feeds/google-merchant.xml",
    "/feeds/meta-catalog.csv",
    "/manifest.webmanifest",
  ]) {
    const r = await fetchOnce(`${base}${p}`, false);
    if (r.status !== 200) errors.push(`${p} → ${r.status}`);
  }

  // 404 and trailing slash.
  const missing = await fetchOnce(`${base}/this-page-does-not-exist-${Date.now()}`, false);
  if (missing.status !== 404) errors.push(`unknown URL → ${missing.status} (expected 404)`);
  const slash = await fetchOnce(`${base}/about/`, false);
  if (
    ![301, 308].includes(slash.status) ||
    new URL(slash.location ?? "", base).pathname !== "/about"
  )
    errors.push(
      `/about/ → ${slash.status} ${slash.location ?? ""} (expected one-hop redirect to /about)`,
    );
  else {
    const hop = await fetchOnce(new URL(slash.location!, base).href, false);
    if (hop.status !== 200) errors.push(`/about/ redirect chain: second hop → ${hop.status}`);
  }

  // Host rules (custom domain only).
  if (customDomain) {
    const apex = host.replace(/^www\./, "");
    const other = host.startsWith("www.") ? apex : `www.${host}`;
    for (const from of [
      `http://${host}/about`,
      `https://${other}/about`,
      `http://${other}/about`,
    ]) {
      const r = await fetchOnce(from, false);
      const target = r.location ? new URL(r.location, from).href : "";
      if (![301, 308].includes(r.status)) errors.push(`${from} → ${r.status} (expected 301/308)`);
      else if (target !== `${base}/about`) {
        // Vercel may upgrade http first; allow exactly one extra hop.
        const next = await fetchOnce(target, false);
        const final = next.location ? new URL(next.location, target).href : target;
        if (final !== `${base}/about`) errors.push(`${from} does not reach ${base}/about`);
        else warnings.push(`${from} takes two hops (${target} first)`);
      }
    }
    const home = await fetchOnce(`${base}/`, false);
    if (/noindex/.test(home.robots ?? ""))
      errors.push(`canonical host sends X-Robots-Tag: ${home.robots} (check NEXT_PUBLIC_SITE_URL)`);
  } else {
    notes.push(`host checks (www/http) skipped: ${host} is not the custom domain`);
    const home = await fetchOnce(`${base}/`, false);
    if (home.robots) notes.push(`${host} sends X-Robots-Tag: ${home.robots}`);
  }

  const report = `# Launch check

Generated by \`npm run launch:check\` against **${base}** on ${new Date().toISOString().slice(0, 10)}.

${notes.map((n) => `- ${n}`).join("\n")}

## Errors (${errors.length})

${
  errors.length
    ? errors
        .sort()
        .map((e) => `- ${e}`)
        .join("\n")
    : "None."
}

## Warnings (${warnings.length})

${warnings.length ? warnings.map((e) => `- ${e}`).join("\n") : "None."}
`;
  writeFileSync(join(process.cwd(), "docs", "launch-report.md"), report);
  console.log(report);
  if (errors.length) process.exit(1);
}

void main();
