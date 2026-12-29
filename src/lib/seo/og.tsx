import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ImageRef } from "@/lib/catalog/types";

export const OG_SIZE = { width: 1200, height: 630 };

// Brand colours (public/brand/README.txt).
const NAVY = "#13324B";
const LIGHT_TEAL = "#7FD1C9";

/** Local file in /public → data URI (ImageResponse cannot fetch relative paths). */
async function publicDataUri(src: string, type: string): Promise<string | null> {
  try {
    const buf = await readFile(join(process.cwd(), "public", src.replace(/^\//, "")));
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

async function artFor(image: ImageRef | null): Promise<string | null> {
  if (!image) return null;
  if (!image.src.startsWith("/")) return image.src;
  const file = image.src.split("?")[0]!;
  return publicDataUri(
    file,
    /\.jpe?g$/.test(file) ? "image/jpeg" : file.endsWith(".svg") ? "image/svg+xml" : "image/png",
  );
}

/**
 * Shared 1200×630 share card: white wordmark on brand navy, eyebrow, title,
 * details line, WhatsApp footer, and the product photo or category line-art.
 */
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
  const [art, wordmark] = await Promise.all([
    artFor(image ?? null),
    publicDataUri("/brand/aura9-wordmark-white.svg", "image/svg+xml"),
  ]);
  const titleSize = title.length > 70 ? 44 : title.length > 40 ? 54 : 64;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: NAVY,
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 56px 48px 64px",
        }}
      >
        {wordmark ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={wordmark} width={176} height={88} alt="" />
        ) : (
          <span />
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {eyebrow ? (
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: LIGHT_TEAL,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              {eyebrow}
            </span>
          ) : null}
          <span
            style={{ fontSize: titleSize, fontWeight: 700, color: "#ffffff", lineHeight: 1.12 }}
          >
            {title}
          </span>
          {details ? <span style={{ fontSize: 28, color: "#c9d6df" }}>{details}</span> : null}
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#c9d6df" }}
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
            padding: 36,
          }}
        >
          <div
            style={{
              width: 400,
              height: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#ffffff",
              borderRadius: 24,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art} width={380} height={380} alt="" style={{ objectFit: "contain" }} />
          </div>
        </div>
      ) : null}
    </div>,
    OG_SIZE,
  );
}
