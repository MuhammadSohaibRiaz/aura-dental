import { ImageResponse } from "next/og";

/** 512×512 raster logo for Organization structured data (Google prefers raster logos). */
export async function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
      }}
    >
      <svg width="400" height="400" viewBox="0 0 28 28">
        <rect width="28" height="28" rx="7" fill="#0c5e63" />
        <path
          d="M8 20 13.2 7h1.6L20 20M10.3 15h7.4"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    { width: 512, height: 512 },
  );
}
