import { ImageResponse } from "next/og";

export const alt = "PawCare — At-Home Pet Grooming & Food Delivery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 24, background: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>🐾</div>
          <div style={{ fontSize: 72, fontWeight: 800 }}>PawCare</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>At-Home Pet Grooming &amp; Food Delivery</div>
        <div style={{ marginTop: 28, fontSize: 36, opacity: 0.9 }}>Book in under 60 seconds · Cash on delivery</div>
      </div>
    ),
    size,
  );
}
