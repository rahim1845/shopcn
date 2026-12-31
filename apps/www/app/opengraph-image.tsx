import { ImageResponse } from "next/og";
import { galleryItems } from "@/lib/gallery";

export const alt = "shopcn, the shadcn registry for stores";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const items = galleryItems();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fcfcfd", color: "#18181b", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 600 }}>shopcn</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: -4, lineHeight: 1.02, maxWidth: 900 }}>The shadcn registry for stores</div>
          <div style={{ marginTop: 28, fontSize: 34, color: "#52525b" }}>{`${items.length} commerce components AI agents build with correctly`}</div>
        </div>
      </div>
    ),
    size
  );
}
