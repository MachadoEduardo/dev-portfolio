import { ImageResponse } from "next/og";
import { site } from "@/src/lib/site";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#18175b",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 76 }}>{site.name}</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 16 }}>
          {site.role}
        </div>
        <div
          style={{
            width: 160,
            height: 10,
            margin: "40px 0",
            background: "#4845d5",
          }}
        />
        <div style={{ display: "flex", fontSize: 32, lineHeight: 1.4 }}>
          {site.headline}
        </div>
      </div>
    ),
    size,
  );
}
