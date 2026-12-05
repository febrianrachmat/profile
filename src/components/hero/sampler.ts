/**
 * Turns a portrait image into particle buffers.
 *
 * The image is drawn (object-fit: cover) into a small offscreen canvas. Each
 * cell gets a score from its luminance and its Sobel edge strength, so the
 * cloud traces hair, jaw, and shoulders instead of filling a rectangle; that
 * keeps the effect working for any photo without segmentation. Points are
 * distributed in proportion to that score until the budget is spent.
 *
 * Coordinates are normalized to the portrait frame (x, y in [-0.5, 0.5]);
 * the shader scales them to world units, so resizing never rebuilds buffers.
 */

export type PortraitCloud = {
  /** Portrait: normalized target xyz. Halo: (angle, radius, yOffset). */
  positions: Float32Array;
  /** Normalized start position for the assemble-in animation */
  scatter: Float32Array;
  /** (random, luminance, kind 0=portrait 1=halo, edge) */
  data: Float32Array;
  count: number;
  portraitCount: number;
};

export type SampleOptions = {
  cols: number;
  aspect: number; // width / height of the frame
  portraitPoints: number;
  haloPoints: number;
};

function gaussian(): number {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  return img;
}

export async function samplePortrait(
  src: string,
  { cols, aspect, portraitPoints, haloPoints }: SampleOptions,
): Promise<PortraitCloud> {
  const img = await loadImage(src);
  const rows = Math.round(cols / aspect);

  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(cols / iw, rows / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  const px = ctx.getImageData(0, 0, cols, rows).data;

  // Luminance
  const lum = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const r = px[i * 4];
    const g = px[i * 4 + 1];
    const b = px[i * 4 + 2];
    lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  // Sobel edge magnitude
  const edge = new Float32Array(cols * rows);
  let maxEdge = 1e-6;
  const L = (x: number, y: number) =>
    lum[Math.min(rows - 1, Math.max(0, y)) * cols + Math.min(cols - 1, Math.max(0, x))];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const gx =
        -L(x - 1, y - 1) - 2 * L(x - 1, y) - L(x - 1, y + 1) +
        L(x + 1, y - 1) + 2 * L(x + 1, y) + L(x + 1, y + 1);
      const gy =
        -L(x - 1, y - 1) - 2 * L(x, y - 1) - L(x + 1, y - 1) +
        L(x - 1, y + 1) + 2 * L(x, y + 1) + L(x + 1, y + 1);
      const m = Math.hypot(gx, gy);
      edge[y * cols + x] = m;
      if (m > maxEdge) maxEdge = m;
    }
  }

  // Score each cell. Soft vignette keeps the frame edges from reading as a box.
  const score = new Float32Array(cols * rows);
  let total = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const e = Math.min(1, (edge[i] / maxEdge) * 1.8);
      edge[i] = e;
      const u = x / (cols - 1);
      const v = y / (rows - 1);
      const vignette =
        smoothstep(0, 0.12, u) * smoothstep(1, 0.88, u) * smoothstep(0, 0.06, v);
      const s = (e * 0.72 + Math.pow(lum[i], 1.6) * 0.42) * vignette;
      score[i] = s;
      total += s;
    }
  }

  const density = portraitPoints / Math.max(total, 1e-6);
  const portrait: number[] = [];
  const portraitData: number[] = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const expected = score[i] * density;
      let n = Math.floor(expected);
      if (Math.random() < expected - n) n++;
      for (let k = 0; k < n; k++) {
        const nx = (x + Math.random()) / cols - 0.5;
        const ny = 0.5 - (y + Math.random()) / rows;
        const nz = (lum[i] - 0.45) * 0.22 + edge[i] * 0.04 + (Math.random() - 0.5) * 0.02;
        portrait.push(nx, ny, nz);
        portraitData.push(Math.random(), lum[i], 0, edge[i]);
      }
    }
  }

  const portraitCount = portrait.length / 3;
  const count = portraitCount + haloPoints;
  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const data = new Float32Array(count * 4);
  positions.set(portrait);
  data.set(portraitData);

  // Halo: a tilted orbit (with a looser dust band) that passes behind and in
  // front of the portrait. Stored as polar coords; the shader animates them.
  for (let j = 0; j < haloPoints; j++) {
    const idx = portraitCount + j;
    const dust = Math.random() < 0.28;
    const radius = dust ? 0.5 + Math.random() * 0.42 : 0.64 + gaussian() * 0.022;
    positions[idx * 3] = Math.random() * Math.PI * 2;
    positions[idx * 3 + 1] = radius;
    positions[idx * 3 + 2] = gaussian() * (dust ? 0.06 : 0.012);
    data[idx * 4] = Math.random();
    data[idx * 4 + 1] = 0.5;
    data[idx * 4 + 2] = 1;
    data[idx * 4 + 3] = dust ? 0 : 1;
  }

  // Scatter: every point starts drifting in a loose volume around its target
  for (let i = 0; i < count; i++) {
    const isHalo = i >= portraitCount;
    const tx = isHalo ? 0 : positions[i * 3];
    const ty = isHalo ? 0 : positions[i * 3 + 1];
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 0.6 + Math.random() * 0.9;
    scatter[i * 3] = tx * 0.4 + Math.sin(phi) * Math.cos(theta) * r;
    scatter[i * 3 + 1] = ty * 0.4 + Math.sin(phi) * Math.sin(theta) * r * 0.8;
    scatter[i * 3 + 2] = Math.cos(phi) * r * 1.6;
  }

  return { positions, scatter, data, count, portraitCount };
}
