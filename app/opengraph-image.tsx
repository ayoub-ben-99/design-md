import { ImageResponse } from "next/og";
import { SITE } from "@/constants/site";

export const alt = SITE.ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card built with Latin copy only: ImageResponse ships no Arabic font.
 * The builder UI itself is fully bilingual (Arabic RTL and English LTR).
 */
export default function OpengraphImage() {
  const tags = ["design.md", "CSS variables", "tailwind.config", "WCAG AA"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0d0f14",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle at 78% 18%, rgba(126,166,255,0.32), transparent 46%), radial-gradient(circle at 12% 88%, rgba(87,214,138,0.22), transparent 42%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 76,
              height: 76,
              borderRadius: 20,
              border: "2px solid #8fb0ff",
              color: "#ffffff",
              fontSize: 42,
              fontWeight: 700,
            }}
          >
            D
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#ffffff", fontSize: 34, fontWeight: 700 }}>
              Design MD Builder
            </span>
            <span style={{ color: "#9ba2b0", fontSize: 22, marginTop: 6 }}>
              bilingual builder · English design.md output
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ color: "#ffffff", fontSize: 72, fontWeight: 700, lineHeight: 1.15 }}>
            A complete design system
          </span>
          <span style={{ color: "#8fb0ff", fontSize: 72, fontWeight: 700, lineHeight: 1.15 }}>
            in a single file
          </span>
          <span style={{ color: "#c3c9d4", fontSize: 26, marginTop: 16 }}>
            Arabic + English UI · Colors · Type · Spacing · Motion · CSS tokens
          </span>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 22px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.18)",
                backgroundColor: "rgba(255,255,255,0.06)",
                color: "#e6e9ef",
                fontSize: 22,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
