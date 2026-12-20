import * as THREE from "three";
import { DIAL_START_DEG, DIAL_SWEEP_DEG } from "./chapters";

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function tileNoise(size: number, cells: number, seed: number): Float32Array {
  const rnd = mulberry32(seed);
  const grid = new Float32Array(cells * cells);
  for (let i = 0; i < grid.length; i += 1) grid[i] = rnd();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    const fy = (y / size) * cells;
    const y0 = Math.floor(fy);
    const ty = smoothstep(fy - y0);
    const ya = ((y0 % cells) + cells) % cells;
    const yb = (ya + 1) % cells;
    for (let x = 0; x < size; x += 1) {
      const fx = (x / size) * cells;
      const x0 = Math.floor(fx);
      const tx = smoothstep(fx - x0);
      const xa = ((x0 % cells) + cells) % cells;
      const xb = (xa + 1) % cells;
      const v00 = grid[ya * cells + xa];
      const v10 = grid[ya * cells + xb];
      const v01 = grid[yb * cells + xa];
      const v11 = grid[yb * cells + xb];
      const top = v00 + (v10 - v00) * tx;
      const bottom = v01 + (v11 - v01) * tx;
      out[y * size + x] = top + (bottom - top) * ty;
    }
  }
  return out;
}

function fbmField(size: number, seed: number): Float32Array {
  const layers = [
    { cells: 4, weight: 0.5 },
    { cells: 8, weight: 0.26 },
    { cells: 16, weight: 0.15 },
    { cells: 32, weight: 0.09 },
  ];
  let total = 0;
  const fields = layers.map((layer, index) => {
    total += layer.weight;
    return {
      data: tileNoise(size, layer.cells, seed + index * 977),
      weight: layer.weight,
    };
  });
  const out = new Float32Array(size * size);
  for (let i = 0; i < out.length; i += 1) {
    let value = 0;
    for (const field of fields) value += field.data[i] * field.weight;
    out[i] = value / total;
  }
  return out;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  options: { repeat?: boolean; anisotropy?: number } = {},
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = options.repeat
    ? THREE.RepeatWrapping
    : THREE.ClampToEdgeWrapping;
  texture.anisotropy = options.anisotropy ?? 4;
  texture.needsUpdate = true;
  return texture;
}

export function makeGroundTexture(kind: "grass" | "soil"): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const field = fbmField(size, kind === "grass" ? 1337 : 4242);

  if (ctx) {
    const image = ctx.createImageData(size, size);
    const dark = hexToRgb(kind === "grass" ? "#4f5f37" : "#4f4130");
    const mid = hexToRgb(kind === "grass" ? "#6c7c48" : "#655640");
    const light = hexToRgb(kind === "grass" ? "#8b9a5d" : "#847155");
    const rnd = mulberry32(kind === "grass" ? 99 : 77);

    for (let i = 0; i < size * size; i += 1) {
      const v = field[i];
      let color =
        v < 0.5 ? mixRgb(dark, mid, v * 2) : mixRgb(mid, light, (v - 0.5) * 2);
      const grain = (rnd() - 0.5) * 16;
      color = [
        Math.max(0, Math.min(255, color[0] + grain)),
        Math.max(0, Math.min(255, color[1] + grain)),
        Math.max(0, Math.min(255, color[2] + grain)),
      ];
      const p = i * 4;
      image.data[p] = color[0];
      image.data[p + 1] = color[1];
      image.data[p + 2] = color[2];
      image.data[p + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }

  return finishTexture(canvas, { repeat: true, anisotropy: 8 });
}

export function makeCloudTexture(seed: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const rnd = mulberry32(seed);

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 18; i += 1) {
      const cx = 128 + (rnd() - 0.5) * 180;
      const cy = 64 + (rnd() - 0.5) * 38;
      const radius = 22 + rnd() * 44;
      const alpha = 0.16 + rnd() * 0.28;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
      gradient.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.55})`);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
  }

  return finishTexture(canvas);
}

export function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.28, "rgba(255,255,255,0.65)");
    gradient.addColorStop(0.62, "rgba(255,255,255,0.18)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return finishTexture(canvas);
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function makeDialTexture(
  kind: "temp" | "humidity",
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  const cx = size / 2;
  const cy = size / 2;
  const radius = 240;
  const isTemp = kind === "temp";
  const min = isTemp ? 10 : 0;
  const max = isTemp ? 45 : 100;
  const majors = isTemp ? 8 : 6;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#FAFAF8";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#D9D9D3";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 22, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#E7E8E0";
  ctx.stroke();

  const angleFor = (fraction: number) =>
    ((DIAL_START_DEG + fraction * DIAL_SWEEP_DEG) * Math.PI) / 180;

  const intervals = majors - 1;
  for (let i = 0; i < intervals; i += 1) {
    for (let j = 1; j < 4; j += 1) {
      const fraction = (i + j / 4) / intervals;
      const angle = angleFor(fraction);
      const r1 = 206;
      const r2 = 191;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#98a097";
      ctx.stroke();
    }
  }

  for (let i = 0; i < majors; i += 1) {
    const fraction = i / intervals;
    const angle = angleFor(fraction);
    const r1 = 222;
    const r2 = 188;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1f2a24";
    ctx.stroke();

    const value = Math.round(min + (max - min) * fraction);
    const labelR = 156;
    ctx.fillStyle = "#1a1a1a";
    ctx.font = '600 23px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      String(value),
      cx + Math.cos(angle) * labelR,
      cy + Math.sin(angle) * labelR,
    );
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#4b6b00";
  ctx.font = '700 23px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText(isTemp ? "SUHU" : "KELEMBAPAN", cx, cy + 78);
  ctx.fillStyle = "#6b746d";
  ctx.font = '600 18px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText(isTemp ? "°C" : "% RH", cx, cy + 108);
  ctx.fillStyle = "#8a928b";
  ctx.font = '600 12px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("AKUTANI · MEJA UJI", cx, cy + 144);

  return finishTexture(canvas, { anisotropy: 8 });
}

export const THERMO_CANVAS_W = 256;
export const THERMO_CANVAS_H = 1024;
export const THERMO_TRACK_UV_X = 96 / THERMO_CANVAS_W;
export const THERMO_TRACK_TOP_Y = 200;
export const THERMO_TRACK_BOTTOM_Y = 880;

export function makeThermometerTexture(): THREE.CanvasTexture {
  const W = THERMO_CANVAS_W;
  const H = THERMO_CANVAS_H;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  ctx.fillStyle = "#FAFAF8";
  ctx.fillRect(0, 0, W, H);
  drawRoundRect(ctx, 12, 12, W - 24, H - 24, 28);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#D9D9D3";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#4b6b00";
  ctx.font = '700 24px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("SUHU UDARA", W / 2, 68);
  ctx.fillStyle = "#6b746d";
  ctx.font = '600 18px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("°C", W / 2, 102);

  ctx.fillStyle = "#ECEDE7";
  drawRoundRect(
    ctx,
    76,
    THERMO_TRACK_TOP_Y - 12,
    40,
    THERMO_TRACK_BOTTOM_Y - THERMO_TRACK_TOP_Y + 24,
    20,
  );
  ctx.fill();
  ctx.strokeStyle = "#D9D9D3";
  ctx.lineWidth = 3;
  ctx.stroke();

  const yFor = (temp: number) =>
    THERMO_TRACK_BOTTOM_Y -
    (temp / 45) * (THERMO_TRACK_BOTTOM_Y - THERMO_TRACK_TOP_Y);
  const bandTop = yFor(32);
  const bandBottom = yFor(24);
  ctx.fillStyle = "#DCEAC0";
  ctx.beginPath();
  ctx.roundRect(80, bandTop, 32, bandBottom - bandTop, 12);
  ctx.fill();

  for (let temp = 0; temp <= 45; temp += 1) {
    const y = yFor(temp);
    const major = temp % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(146, y);
    ctx.lineTo(major ? 182 : 168, y);
    ctx.lineWidth = major ? 4 : 2;
    ctx.strokeStyle = major ? "#1f2a24" : "#98a097";
    ctx.stroke();
    if (major) {
      ctx.fillStyle = "#1a1a1a";
      ctx.font = '600 24px ui-monospace, "SF Mono", Menlo, monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(String(temp), 192, y + 1);
      ctx.textAlign = "center";
    }
  }

  ctx.fillStyle = "#8a928b";
  ctx.font = '600 13px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.textAlign = "center";
  ctx.fillText("AKUTANI · BMKG", W / 2, 944);
  ctx.fillText("ADM4", W / 2, 968);

  return finishTexture(canvas, { anisotropy: 8 });
}

export function makeMarkerTexture(
  number: string,
  title: string,
): THREE.CanvasTexture {
  const W = 512;
  const H = 384;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  ctx.fillStyle = "#FAFAF8";
  drawRoundRect(ctx, 8, 8, W - 16, H - 16, 38);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#D9D9D3";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#4b6b00";
  ctx.font = '700 22px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText(`TAHAP ${number}`, 44, 68);

  ctx.beginPath();
  ctx.arc(W - 58, 60, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#3f7d26";
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font =
    '800 128px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(number, 40, 208);

  ctx.fillStyle = "#1a1a1a";
  ctx.font = `700 ${title.length > 13 ? 32 : 36}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
  ctx.fillText(title, 44, 300);

  ctx.fillStyle = "#8a928b";
  ctx.font = '600 15px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("AKUTANI · CARA KERJA", 44, 346);

  return finishTexture(canvas, { anisotropy: 8 });
}

export function makePlaqueTexture(
  name: string,
  scientificName: string,
): THREE.CanvasTexture {
  const W = 512;
  const H = 192;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  ctx.fillStyle = "#FAFAF8";
  drawRoundRect(ctx, 6, 6, W - 12, H - 12, 26);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#D9D9D3";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#4b6b00";
  ctx.font = '700 16px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("SPESIMEN", 36, 44);

  ctx.fillStyle = "#0a0a0a";
  ctx.font =
    '700 52px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(name, 34, 106);

  ctx.fillStyle = "#6b746d";
  ctx.font =
    'italic 500 24px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(scientificName, 36, 148);

  return finishTexture(canvas, { anisotropy: 8 });
}

export function makeScanBoardTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 720;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  ctx.fillStyle = "#0f1713";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(139,210,103,0.08)";
  ctx.lineWidth = 1;
  for (let x = 64; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 64; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8bd267";
  ctx.lineWidth = 4;
  const c = 44;
  const m = 22;
  const corners: Array<[number, number, number, number]> = [
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [m, H - m, 1, -1],
    [W - m, H - m, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * c);
    ctx.stroke();
  }

  ctx.textBaseline = "middle";
  ctx.font = '700 21px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillStyle = "#8bd267";
  ctx.textAlign = "left";
  ctx.fillText("SCAN 03 · DAUN CABAI", 56, 54);
  ctx.textAlign = "right";
  ctx.fillStyle = "#dfe7e0";
  ctx.fillText("YOLO11s · 640 PX", W - 56, 54);

  ctx.font = '600 16px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillStyle = "rgba(223,231,224,0.55)";
  ctx.textAlign = "left";
  ctx.fillText("12 KELAS", 56, H - 46);
  ctx.textAlign = "right";
  ctx.fillText("CONF 0.35 · NMS 0.5", W - 56, H - 46);

  return finishTexture(canvas, { anisotropy: 8 });
}

export function makeBackdropTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 554;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  const glow = ctx.createRadialGradient(
    W * 0.48,
    H * 0.58,
    20,
    W * 0.48,
    H * 0.58,
    W * 0.62,
  );
  glow.addColorStop(0, "#2a4633");
  glow.addColorStop(0.48, "#16251b");
  glow.addColorStop(1, "#0b120e");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(139,210,103,0.07)";
  ctx.lineWidth = 1;
  for (let x = 64; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 64; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(139,210,103,0.3)";
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 20, 20, W - 40, H - 40, 22);
  ctx.stroke();

  ctx.strokeStyle = "#8bd267";
  ctx.lineWidth = 5;
  const c = 38;
  const m = 34;
  const corners: Array<[number, number, number, number]> = [
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [m, H - m, 1, -1],
    [W - m, H - m, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * c);
    ctx.stroke();
  }

  ctx.textBaseline = "middle";
  ctx.font = '700 19px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillStyle = "#8bd267";
  ctx.textAlign = "left";
  ctx.fillText("MEJA UJI TUMBUH", 66, 58);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(223,231,224,0.45)";
  ctx.font = '600 14px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("AKUTANI · FIELD INSTRUMENT", W / 2, 58);
  ctx.textAlign = "right";
  ctx.fillStyle = "#8bd267";
  ctx.font = '700 19px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("SPESIMEN 01—03", W - 66, 58);

  return finishTexture(canvas, { anisotropy: 8 });
}

export function makeDetectionLabelTexture(
  name: string,
  meta: string,
  color: string,
): THREE.CanvasTexture {
  const W = 512;
  const H = 128;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finishTexture(canvas);

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(8,12,9,0.9)";
  drawRoundRect(ctx, 4, 16, W - 8, H - 32, 26);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(40, H / 2, 8, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f7f7f5";
  ctx.font =
    '700 30px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(name, 62, H / 2 + 1);

  ctx.textAlign = "right";
  ctx.fillStyle = color;
  ctx.font = '600 23px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText(meta, W - 26, H / 2 + 1);

  return finishTexture(canvas, { anisotropy: 8 });
}
