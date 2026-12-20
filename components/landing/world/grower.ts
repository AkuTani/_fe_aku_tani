import * as T from "three";
import { Model, type Point } from "./model";
import { mulberry32 } from "./textures";

const tau = Math.PI * 2;
const skin = "#a45632",
  denim = "#233039",
  straw = "#ffc366";
const point = (
  x: number,
  y: number,
  z: number,
  r: number,
  a: number,
): Point => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function caping(m: Model, detail: boolean) {
  const n = detail ? 72 : 24;
  const rim = (i: number, r: number) =>
    point(0, 0.97 - r * 0.57, -0.042, r, (tau * i) / n);
  for (let i = 0; i < n; i++) {
    m.triangle(
      [0, 0.97, -0.042],
      rim(i, 0.408),
      rim(i + 1, 0.408),
      straw,
      0.72 + (0.26 * ((i * 7) % 13)) / 13,
    );
    m.quad(
      rim(i, 0.408),
      rim(i + 1, 0.408),
      rim(i + 1, 0.42),
      rim(i, 0.42),
      "#b06021",
    );
    if (!detail) continue;
    m.triangle(
      [0, 0.97, -0.042],
      rim(i, 0.407),
      rim(i + 0.085, 0.407),
      "#985119",
    );
    for (let k = 1; k <= 19; k++) {
      const r = 0.02 * k;
      function weave(j: number, d: number): Point {
        const p = rim(j, d);
        p[1] += 0.0018;
        return p;
      }
      m.quad(
        weave(i, r),
        weave(i + 1, r),
        weave(i + 1, r + 0.003),
        weave(i, r + 0.003),
        k % 6 ? "#bd742f" : "#91481c",
        i % 2 ? 1 : 0.75,
      );
    }
  }
  m.ball([0, 0.961, -0.042], [0.036, 0.02, 0.036], "#884a1d");
}

function harvestBasket(m: Model) {
  const random = mulberry32(31);
  const x = 0.28,
    z = 0.136;
  const edge = (i: number, t: number) =>
    point(x, -0.028 + t * 0.32, z, 0.116 + 0.072 * t, (tau * i) / 28);
  for (let j = 0; j < 15; j++) {
    for (let i = 0; i < 28; i++) {
      const t = j / 15,
        u = (j + 1) / 15;
      m.quad(
        edge(i, t),
        edge(i + 1, t),
        edge(i + 1, u),
        edge(i, u),
        j === 14 || j === 0 ? "#793818" : (i + j) % 2 ? "#b46b33" : "#e49941",
        0.87 + random() * 0.13,
      );
    }
  }
  for (let i = 0; i < 95; i++) {
    const a = i * 2.4,
      h = 0.38 + 0.27 * random(),
      r = 0.17 + 0.14 * random();
    m.triangle(
      point(x, 0.2, z, 0.11, a - 0.17),
      point(x, 0.2, z, 0.11, a + 0.17),
      point(x, h, z, r, a),
      i % 2 ? "#a8cb33" : "#639726",
    );
  }
}

// Local forward is -Z. The feet stay planted while the upper body pivots at the hips.
export function grower(shirt: string, planting: boolean) {
  const root = new T.Group();
  const body = new Model(),
    legs = new Model();
  const hips = planting ? 0.642 : 0.92;
  for (const s of [-1, 1]) {
    const hip: Point = [s * 0.11, hips - 0.03, 0],
      knee: Point = [s * 0.144, 0.45, -0.055 + s * 0.086],
      heel: Point = [s * 0.173, 0.088, 0.025 + s * 0.125];
    legs.segment(hip, knee, 0.137, 0.098, denim);
    legs.ball(knee, [0.104, 0.118, 0.11], denim);
    legs.segment(knee, heel, 0.082, 0.05, skin);
    const cuff: Point = [s * 0.156, 0.282, s * 0.099 - 0.021];
    legs.segment(knee, cuff, 0.113, 0.105, denim);
    legs.segment([cuff[0], 0.325, cuff[2]], cuff, 0.12, 0.114, "#475853");
    legs.ball([heel[0], 0.055, heel[2] - 0.06], [0.078, 0.06, 0.146], skin);
    legs.ball(
      [heel[0], 0.025, heel[2] - 0.065],
      [0.08, 0.03, 0.152],
      "#20262b",
    );
  }
  legs.ball([0, hips - 0.04, 0], [0.26, 0.153, 0.16], denim, true);
  const bands = [
    [-0.104, 0.283, 0.187],
    [0.06, 0.246, 0.175],
    [0.14, 0.24, 0.174],
    [0.18, 0.23, 0.162],
    [0.31, 0.235, 0.166],
    [0.475, 0.274, 0.16],
    [0.56, 0.225, 0.123],
    [0.602, 0.11, 0.106],
  ];
  const hem = (j: number, i: number): Point => {
    const [y, w, d] = bands[j],
      a = (i * tau) / 22;
    return [
      w * Math.cos(a),
      y + 0.012 * Math.sin(3 * a + j),
      d * Math.sin(a) - 0.064 * y,
    ];
  };
  for (let j = 0; j < bands.length - 1; j++)
    for (let i = 0; i < 22; i++) {
      body.quad(
        hem(j, i),
        hem(j, i + 1),
        hem(j + 1, i + 1),
        hem(j + 1, i),
        shirt,
        0.93 + 0.12 * Math.sin(i * 2 + j),
      );
    }
  body.segment([0, 0.53, -0.038], [0, 0.74, -0.04], 0.091, 0.092, skin);
  const head = new Model();
  head.ball([0, 0.711, -0.056], [0.133, 0.172, 0.142], skin, true);
  head.ball([0, 0.743, -0.023], [0.145, 0.143, 0.143], "#231910", true);
  head.ball([0, 0.704, -0.188], [0.03, 0.038, 0.042], skin);
  caping(head, !planting);
  for (const s of [-1, 1]) {
    const shoulder: Point = [0.234 * s, 0.48, -0.02];
    const elbow: Point = planting
      ? [s * 0.219, 0.23, -0.206]
      : s === -1
        ? [-0.345, 0.397, -0.33]
        : [0.38, 0.216, 0.024];
    const hand: Point = planting
      ? [s * 0.126, 0.075, -0.619]
      : s === -1
        ? [-0.294, 0.655, -0.24]
        : [0.391, -0.038, -0.146];
    body.ball(shoulder, [0.096, 0.096, 0.098], shirt, true);
    body.segment(shoulder, elbow, 0.096, 0.076, shirt);
    body.ball(elbow, [0.077, 0.079, 0.08], shirt);
    body.segment(elbow, hand, 0.067, 0.037, skin);
    body.ball(hand, [0.055, 0.067, 0.054], skin, true);
    if (planting) {
      for (let j = 0; j < 6; j++)
        body.triangle(
          hand,
          [hand[0] + 0.035, 0.12, -0.55],
          [hand[0] + 0.05 * Math.sin(j), 0.34, -0.64 + j * 0.034],
          "#a7c747",
        );
    }
  }
  if (!planting) {
    // Woven shoulder strap, neck cloth and a wooden hoe resting on the left shoulder.
    body.segment(
      [-0.185, 0.537, 0.068],
      [0.255, 0.139, 0.181],
      0.034,
      0.034,
      "#512c1a",
    );
    body.segment(
      [0, 0.557, -0.035],
      [0, 0.643, -0.035],
      0.177,
      0.122,
      "#b94018",
    );
    for (let i = 0; i < 12; i++) {
      const edge = (j: number, s: number): Point => [
        0.07 * s + 0.022 * Math.sin(j * 0.55),
        0.606 - j * 0.042,
        0.138 + j * 0.004 + 0.02 * Math.sin(j * 0.44),
      ];
      body.quad(
        edge(i, -1),
        edge(i, 1),
        edge(i + 1, 1),
        edge(i + 1, -1),
        [2, 9, 11].includes(i) ? "#e09949" : "#b33819",
      );
    }
    body.segment(
      [-0.412, 0.692, -0.482],
      [0.32, 0.437, 1.013],
      0.023,
      0.03,
      "#ae6c30",
    );
    body.segment(
      [0.264, 0.454, 0.899],
      [0.313, 0.44, 1.003],
      0.044,
      0.047,
      "#4b4840",
    );
    body.box(
      [0.383, 0.296, 0.897],
      [0.263, 0.364, 0.031],
      "#565349",
      [0.4, 0.02, 0.245],
    );
    harvestBasket(body);
  }
  const torso = body.mesh();
  const neck = head.mesh();
  neck.position.set(0, 0.61, -0.04);
  neck.geometry.translate(0, -0.61, 0.04);
  torso.add(neck);
  torso.position.y = hips;
  root.add(legs.mesh(), torso);
  return {
    root,
    update(time: number) {
      torso.rotation.x = planting
        ? -1.04 - 0.39 * Math.sin(time * 1.72 + root.position.x)
        : -0.045 + 0.012 * Math.sin(time * 1.8);
      if (planting) neck.rotation.x = -0.56 * torso.rotation.x;
      torso.rotation.y =
        (planting ? 0.11 : 0.038) * Math.sin(time * 0.82 + root.position.z);
    },
  };
}
