// Builds the site's brand assets.
//
//   node scripts/build-brand-assets.mjs [path/to/portrait-source]
//
// 1. RF mark: keys the black background out of public/logo-original.png,
//    trims to the mark, and remaps its metallic shading onto the site palette
//    (glow #A8C7FF → ink #F5F7FC) so it reads on the midnight background.
//    Output: public/brand/rf-mark.png
// 2. Portrait (optional): resizes a source photo to a 4:5, 1000×1250 JPEG.
//    Output: public/portrait/rachmat-febrian.jpg
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (...p) => join(root, "public", ...p);

// ---- RF mark ---------------------------------------------------------------
{
  const LO = 14; // luminance at/below: fully transparent
  const HI = 44; // luminance at/above: fully opaque
  const dark = [168, 199, 255]; // shadows of the bevel → glow
  const light = [245, 247, 252]; // highlights → ink

  const { data, info } = await sharp(pub("logo-original.png"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Luminance range of the mark itself, for normalizing the shading
  let min = 255;
  let max = 0;
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (l >= HI) {
      min = Math.min(min, l);
      max = Math.max(max, l);
    }
  }

  for (let i = 0; i < data.length; i += 4) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const alpha = l <= LO ? 0 : l >= HI ? 255 : Math.round(((l - LO) / (HI - LO)) * 255);
    // Lift the shading so even the darkest bevel stays clearly visible
    const t = Math.min(1, Math.max(0, (l - min) / (max - min)));
    const k = 0.35 + 0.65 * Math.pow(t, 0.8);
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(dark[c] + (light[c] - dark[c]) * k);
    data[i + 3] = alpha;
  }

  await mkdir(pub("brand"), { recursive: true });
  const out = pub("brand", "rf-mark.png");
  const img = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
  const meta = await sharp(img).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile(out);
  console.log(`rf-mark.png ${meta.width}x${meta.height}`);
}

// ---- Portrait ----------------------------------------------------------------
const portraitSrc = process.argv[2];
if (portraitSrc) {
  await mkdir(pub("portrait"), { recursive: true });
  const meta = await sharp(portraitSrc)
    .resize(1000, 1250, { fit: "cover", position: "attention" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(pub("portrait", "rachmat-febrian.jpg"));
  console.log(`rachmat-febrian.jpg ${meta.width}x${meta.height} ${Math.round(meta.size / 1024)}KB`);
}
