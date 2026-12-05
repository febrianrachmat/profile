import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { profile } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name} · Full Stack Developer & Creative Technologist`;

export default function OpengraphImage() {
  const read = (...p: string[]) =>
    `data:image/${p.at(-1)!.endsWith(".png") ? "png" : "jpeg"};base64,${readFileSync(
      join(process.cwd(), "public", ...p),
    ).toString("base64")}`;
  const mark = read("brand", "rf-mark.png");
  const photo = read("portrait", "rachmat-febrian.jpg");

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
          background:
            "radial-gradient(circle at 85% 20%, rgba(40,100,255,0.28), rgba(16,28,53,0.6) 40%, #080D1B 75%)",
          color: "#F5F7FC",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          width={320}
          height={400}
          alt=""
          style={{
            position: "absolute",
            right: 80,
            top: 115,
            borderRadius: 4,
            
            opacity: 0.9,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 20, letterSpacing: 3, color: "#8794AD" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={62} height={56} alt="" />
          <span>PORTFOLIO / 2026 · SURABAYA, INDONESIA</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, fontWeight: 700, lineHeight: 0.86, letterSpacing: -8 }}>RACHMAT</div>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 700, lineHeight: 0.86, letterSpacing: -8 }}>
            FEBRIAN<span style={{ color: "#2864FF" }}>.</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 21, letterSpacing: 3, color: "#A8C7FF" }}>
          FULL STACK DEVELOPER · CREATIVE TECHNOLOGIST
        </div>
      </div>
    ),
    { ...size },
  );
}
