import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Default link-preview image for every page that doesn't set its own.
export const alt = "Kothay Khelbo: book a turf in Dhaka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Marketplace palette (app/globals.css): coral brand, near-black ink, hairlines.
const CORAL = "#d93a32";
const INK = "#222222";
const LINE = "#dddddd";

// Brand font (Figtree), static weights: the image renderer can't use the
// woff2 that next/font serves the site. Read once at build time.
const fontDir = join(process.cwd(), "assets/fonts");
const [figtreeBold, figtreeExtraBold] = await Promise.all([
  readFile(join(fontDir, "Figtree-Bold.ttf")),
  readFile(join(fontDir, "Figtree-ExtraBold.ttf")),
]);

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#ffffff",
        color: INK,
        fontFamily: "Figtree",
      }}
    >
      <div
        style={{
          fontSize: 44,
          fontWeight: 800,
          color: CORAL,
          letterSpacing: "-0.02em",
        }}
      >
        kothay khelbo
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            fontSize: 80,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            maxWidth: 900,
          }}
        >
          Free today at turfs across Dhaka.
        </div>
        <div
          style={{ display: "flex", gap: 14, fontSize: 30, fontWeight: 700 }}
        >
          {["7 PM", "8 PM", "9 PM", "10 PM"].map((time, i) => (
            <div
              key={time}
              style={{
                padding: "10px 20px",
                borderRadius: 16,
                border: `3px solid ${i === 1 ? CORAL : LINE}`,
                background: i === 1 ? CORAL : "#ffffff",
                color: i === 1 ? "#ffffff" : INK,
              }}
            >
              {time}
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Figtree", data: figtreeBold, weight: 700, style: "normal" },
        {
          name: "Figtree",
          data: figtreeExtraBold,
          weight: 800,
          style: "normal",
        },
      ],
    },
  );
}
