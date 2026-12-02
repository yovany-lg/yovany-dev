import { ImageResponse } from "next/og";

export const alt = "Yovany Luis, senior software engineer building AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dynamically generated share image, light studio look, no static asset.
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#faf9f6",
          color: "#0c0c0b",
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#5f5d57",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 13, height: 13, borderRadius: 99, background: "#f0341a" }} />
            YOVANY.DEV
          </div>
          <div>SENIOR SOFTWARE ENGINEER</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 88,
              fontWeight: 800,
              lineHeight: 1.0,
              letterSpacing: -3,
              maxWidth: 1000,
            }}
          >
            <span>I build AI agents that&nbsp;</span>
            <span style={{ color: "#f0341a" }}>hold up in production.</span>
          </div>
          <div style={{ marginTop: 34, fontSize: 28, color: "#5f5d57" }}>
            10 years · TypeScript · LangGraph · AWS · ex-Immunefi, Thrive Market
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
