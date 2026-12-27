import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import staticRedirects from "./src/config/redirects.json";

/** Canonical origin (NEXT_PUBLIC_SITE_URL); other hosts are kept out of search engines. */
const canonical = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://aura9.my");
const canonicalHost = canonical.host;
const isLocal = /^(localhost|127.0.0.1)(:|$)/.test(canonicalHost);
/** Host matchers in next.config are regular expressions: escape the dots. */
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Supabase Storage host for product photos. Falls back to any *.supabase.co
 * project until NEXT_PUBLIC_SUPABASE_URL is set.
 */
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return "**.supabase.co";
  }
})();

/**
 * Fingerprint of public/popular-products. It is added to the picture URLs, so
 * replacing a file (same name) shows the new picture straight after a deploy.
 */
const siteImagesVersion = (() => {
  const dir = join(process.cwd(), "public", "popular-products");
  const hash = createHash("sha256");
  for (const file of readdirSync(dir).sort())
    hash.update(file).update(readFileSync(join(dir, file)));
  return hash.digest("hex").slice(0, 10);
})();

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_IMAGES_VERSION: siteImagesVersion },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    // Site pictures may carry ?v=<fingerprint>; every other local file has no query.
    localPatterns: [{ pathname: "/popular-products/**" }, { pathname: "/**", search: "" }],
    remotePatterns: [
      {
        protocol: "https",
        hostname: supabaseHost,
        pathname: "/storage/v1/object/public/product-images/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Preview deployments and the vercel.app address (once the real domain
      // is the canonical one) must not compete with the canonical site.
      // Skipped for local builds (canonical localhost), e.g. tests and CI.
      ...(isLocal
        ? []
        : [
            {
              source: "/:path*",
              missing: [{ type: "host" as const, value: escapeRe(canonicalHost) }],
              headers: [{ key: "X-Robots-Tag", value: "noindex" }],
            },
          ]),
    ];
  },
  async rewrites() {
    // Conventional root URLs served from the brand folder (public/brand).
    return [
      { source: "/favicon.ico", destination: "/brand/favicon.ico" },
      { source: "/logo.png", destination: "/brand/logo.png" },
      { source: "/apple-touch-icon.png", destination: "/brand/apple-touch-icon.png" },
    ];
  },
  async redirects() {
    const rules = [
      // Fixed 301s kept in the repo (renames handled in the admin live in Supabase).
      ...(staticRedirects as { source: string; destination: string }[]).map((r) => ({
        ...r,
        permanent: true,
      })),
    ];
    // www → apex (or apex → www), no chains: straight to the canonical origin.
    const other = canonicalHost.startsWith("www.")
      ? canonicalHost.slice(4)
      : `www.${canonicalHost}`;
    if (!canonicalHost.endsWith("vercel.app") && !isLocal) {
      rules.push({
        source: "/:path*",
        has: [{ type: "host", value: escapeRe(other) }],
        destination: `${canonical.origin}/:path*`,
        permanent: true,
      } as never);
    }
    return rules;
  },
};

// MDX for buying guides (content/guides/*.mdx), imported by the guide pages.
const withMDX = createMDX({
  // GitHub-flavoured Markdown (tables). Plugin names as strings for Turbopack.
  options: { remarkPlugins: ["remark-gfm"] },
});

export default withMDX(nextConfig);
