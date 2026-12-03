import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

/** Default social share image (1200×630) for every page that doesn't set its own. Placeholder art: swap for a designed image when ready. */
export const alt = `${SITE_NAME}: beauty and personal-care manufacturer and brand builder`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const assets = join(process.cwd(), "public/assets");
  const [logo, gotham] = await Promise.all([
    readFile(join(assets, "images/logo.png")),
    readFile(join(assets, "fonts/Gotham-Medium.otf")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          background: "radial-gradient(circle at 50% 35%, #6f7d61 0%, #404b43 60%, #2f3832 100%)",
          color: "#f4efe6",
          fontFamily: "Gotham",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={420} height={217} alt="" />
        <div style={{ fontSize: 34, letterSpacing: 1, opacity: 0.9 }}>Beauty &amp; personal care, from concept to shelf</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gotham", data: gotham, style: "normal", weight: 500 }] },
  );
}
