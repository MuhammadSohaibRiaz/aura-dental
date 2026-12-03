import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import type { ImageRef } from "@/lib/catalog/types";

export const OG_SIZE = { width: 1200, height: 630 };
const ACCENT = "#0c5e63";

/** Local placeholder SVG → data URI (ImageResponse cannot fetch relative paths). */
async function placeholderDataUri(src: string): Promise<string | null> {
  try {
    const svg = await readFile(join(process.cwd(), "public", src.replace(/^\//, "")), "utf8");
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  } catch {
    return null;
  }
}

async function artFor(image: ImageRef | null): Promise<string | null> {
  if (!image) return null;
  return image.isPlaceholder ? placeholderDataUri(image.src) : image.src;
}

function Mark() {
  return (
    <svg width="56" height="56" viewBox="0 0 28 28">
      <rect width="28" height="28" rx="7" fill={ACCENT} />
      <path
        d="M8 20 13.2 7h1.6L20 20M10.3 15h7.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Shared 1200×630 card: brand, eyebrow, title, details line, footer, optional art. */
export async function ogCard({
  eyebrow,
  title,
  details,
  image,
}: {
  eyebrow?: string;
  title: string;
  details?: string;
  image?: ImageRef | null;
}): Promise<ImageResponse> {
  const art = await artFor(image ?? null);
  const titleSize = title.length > 70 ? 44 : title.length > 40 ? 54 : 64;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 56px 48px 64px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Mark />
          <span style={{ fontSize: 34, fontWeight: 700, color: "#181b20" }}>{siteConfig.name}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {eyebrow ? (
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: ACCENT,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              {eyebrow}
            </span>
          ) : null}
          <span
            style={{ fontSize: titleSize, fontWeight: 700, color: "#181b20", lineHeight: 1.12 }}
          >
            {title}
          </span>
          {details ? <span style={{ fontSize: 28, color: "#4f5763" }}>{details}</span> : null}
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#3b424b" }}
        >
          <span
            style={{
              display: "flex",
              background: "#0e7a40",
              color: "#fff",
              padding: "8px 18px",
              borderRadius: 999,
              fontWeight: 700,
            }}
          >
            Order on WhatsApp
          </span>
          <span>Delivered across Malaysia</span>
        </div>
      </div>
      {art ? (
        <div
          style={{
            width: 470,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f7f8f9",
            borderLeft: "2px solid #e5e8eb",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} width={420} height={420} alt="" style={{ objectFit: "contain" }} />
        </div>
      ) : null}
    </div>,
    OG_SIZE,
  );
}
