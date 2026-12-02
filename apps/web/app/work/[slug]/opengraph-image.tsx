import { ImageResponse } from "next/og";
import { cases, getCase } from "../../../lib/work";

export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

export const alt = "Case study by Yovany Luis";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCase(slug);
  const name = c?.name ?? "Case study";
  const tagline = c?.tagline ?? "";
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
            gap: 14,
            fontSize: 22,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#5f5d57",
          }}
        >
          <div style={{ width: 13, height: 13, borderRadius: 99, background: "#f0341a" }} />
          CASE STUDY
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 120, fontWeight: 800, lineHeight: 1.0, letterSpacing: -4 }}>
            {name}
          </div>
          <div style={{ display: "flex", marginTop: 30, fontSize: 34, lineHeight: 1.3, color: "#5f5d57", maxWidth: 980 }}>
            {tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #d6d3cb",
            paddingTop: 24,
            fontSize: 22,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#5f5d57",
          }}
        >
          <div>yovany.dev</div>
          <div>Yovany Luis</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
