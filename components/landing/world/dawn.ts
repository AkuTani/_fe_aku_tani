import * as T from "three";
import { mulberry32 } from "./textures";

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return { ctx, texture };
}

// Painted at startup in panorama coordinates so the sun stays circular on resize.
export function dawn() {
  const { ctx, texture } = surface(3072, 1280),
    random = mulberry32(382);
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#062326");
  sky.addColorStop(0.37, "#2f5550");
  sky.addColorStop(0.72, "#de9b58");
  sky.addColorStop(1, "#fac471");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 3072, 1280);
  const x = 1930,
    y = 313;
  function glow(radius: number, c: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, c);
    g.addColorStop(1, "rgba(255,151,51,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 3072, 1280);
  }
  glow(794, "#ffa451ed");
  glow(337, "#ff912ede");
  const sun = ctx.createLinearGradient(0, y - 155, 0, y + 155);
  sun.addColorStop(0, "#ffefa6");
  sun.addColorStop(1, "#ff902c");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(x, y, 152, 0, 2 * Math.PI);
  ctx.fill();
  function haze(n: number, top: number, spread: number) {
    for (let i = 0; i < n; i++) {
      const cx = random() * 3072,
        cy = top + random() * spread;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.018 + random() * 0.15);
      const r = 34 + random() * 410;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, random() > 0.55 ? "#ffce871a" : "#16353713");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, 2 * r, 2 * r);
      ctx.restore();
    }
  }
  haze(340, 142, 416);
  for (let i = 0; i < 4; i++) {
    const c = ["#855a42", "#45514a", "#25453d", "#15362f"][i];
    const g = ctx.createLinearGradient(0, 366 + i * 70, 0, 720 + i * 16);
    g.addColorStop(0, c);
    g.addColorStop(1, i < 3 ? "#d7a971" : "#4c624a");
    ctx.fillStyle = g;
    let jitter = 0;
    for (let j = 0; j < 3072; j++) {
      jitter = 0.94 * jitter + (random() - 0.5) * 4;
      const u = j * 0.008 + i * 3;
      const volcano = i === 0 ? 190 * Math.exp(-Math.abs(j - 1740) / 217) : 0;
      const ridge =
        482 +
        i * 51 +
        51 * Math.sin(u) +
        21 * Math.sin(u * 2.1) +
        6 * Math.sin(u * 7) +
        jitter -
        volcano;
      ctx.fillRect(j, ridge, 1, 1280);
      if (i > 1 && random() < 0.44) {
        const h = random() * i * 6;
        ctx.fillRect(j, ridge - h, 2, h + 5);
      }
    }
    haze(100, 442 + i * 50, 106);
  }
  // Swallows in the morning thermals.
  ctx.fillStyle = "#242e21";
  for (let i = 0; i < 14; i++) {
    const x = 1720 + random() * 423,
      y = 184 + random() * 149;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(random() * 0.75 - 0.45);
    const s = 0.28 + random() * 0.71;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.quadraticCurveTo(-6, -7, 0, 0);
    ctx.quadraticCurveTo(5, -9, 17, -7);
    ctx.quadraticCurveTo(6, -6, 0, 4);
    ctx.quadraticCurveTo(-9, -5, -17, -6);
    ctx.fill();
    ctx.restore();
  }
  return texture;
}

export function lettering() {
  const { ctx, texture } = surface(4096, 768);
  const gradient = ctx.createLinearGradient(0, 40, 0, 724);
  gradient.addColorStop(0, "#fffde7");
  gradient.addColorStop(0.5, "#f0f1ce");
  gradient.addColorStop(1, "#c5d5aa");
  ctx.fillStyle = gradient;
  ctx.font = "bold 920px Arial, sans-serif";
  const word = "AKUTANI";
  const spacing = (4080 - ctx.measureText(word).width) / (word.length - 1);
  let x = 8;
  for (const letter of word) {
    ctx.fillText(letter, x, 697);
    x += ctx.measureText(letter).width + spacing;
  }
  const material = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    fog: false,
    depthWrite: false,
  });
  return new T.Mesh(new T.PlaneGeometry(1, 1), material);
}
