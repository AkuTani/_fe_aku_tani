import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import * as A from "./kit/audit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 900;
const HEIGHT = 520;

const BENCH = { x: -100, y: -45, w: 200, d: 90, r: 5 };
const BENCH_H = 80;
const TOP_H = 7;
const SHELF = { x: -98, y: -36.8, w: 196, d: 73.6, r: 2 };
const STRIP = { x: 91, y: -38, w: 8, d: 76, r: 1 };
const LABEL = { x: -95, y: 34, w: 73, d: 8, r: 1 };
const RACK = { x: -95, y: -30, w: 44, d: 32, r: 2 };
const POT = [14, 12];
const POT_Z = 80.6;
const FLOOR = { x: -140, y: -85, w: 280, d: 170, r: 8 };
const DIALS = [
  { id: "temp", cx: 640, cy: 145, r: 50, min: 10, max: 45, label: "SUHU °C" },
  { id: "hum", cx: 760, cy: 145, r: 50, min: 0, max: 100, label: "KELEMBAPAN %" },
];
const STATES = [
  { name: "Kangkung", temp: [24, 32], hum: [60, 85], sampleTemp: 31, sampleHum: 78, status: "Sesuai", ok: true, note: "Suhu dan kelembapan berada di rentang." },
  { name: "Cabai", temp: [21, 30], hum: [60, 80], sampleTemp: 31, sampleHum: 78, status: "Perlu perhatian", ok: false, note: "Suhu 1°C di atas rentang. Kelembapan masih sesuai." },
  { name: "Pakcoy", temp: [18, 28], hum: [60, 80], sampleTemp: 31, sampleHum: 78, status: "Perlu naungan", ok: false, note: "Suhu 3°C di atas rentang. Pertimbangkan naungan saat siang." },
];

const P = k.fitProjection(
  [...k.boxCorners(BENCH, 0, BENCH_H), [92, 0, 120], [POT[0], POT[1], 152], [RACK.x, RACK.y, 120], [RACK.x + RACK.w, RACK.y, 120]],
  540,
  HEIGHT,
  { pad: 40, azimuth: 42 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

const R = A.recorder(P);
const put = (name, atPoint, svg, shapes) => R.put({ name, at: atPoint, svg, shapes: shapes.map((shape) => R.solid(shape)) });

R.solid(A.slab(FLOOR, -1, 1, { name: "stand.floor", ground: true }));

const legPoints = byDepth([
  [BENCH.x + 4, BENCH.y + 5],
  [BENCH.x + BENCH.w - 4, BENCH.y + 5],
  [BENCH.x + 4, BENCH.y + BENCH.d - 5],
  [BENCH.x + BENCH.w - 4, BENCH.y + BENCH.d - 5],
]);

legPoints.forEach(([x, y]) => {
  const name = R.nameFor("bench.leg");
  const foot = { x: x - 4.5, y: y - 4.5, w: 9, d: 9, r: 1.4 };
  const post = { x: x - 3.2, y: y - 3.2, w: 6.4, d: 6.4, r: 1 };
  const svg = [
    S(k.slabOf(foot, 0, 3, P, 2, 0.4), { tone: "lo" }),
    S(k.slabOf(post, 3, 70, P, 2, 0.4), { tone: "mid", className: "wood" }),
  ].join("");
  put(name, [x, y, 36], svg, [
    A.slab(foot, 0, 3, { name: `${name}.foot` }, 2),
    A.slab(post, 3, 70, { name }, 2),
  ]);
});

const shelfSvg = [
  S(k.slabOf(SHELF, 25, 4, P, 4, 0.6), {
    tone: "mid",
    className: "wood",
    inner: L(k.sideSeam(SHELF, 27, P, 4), { tone: "faint" }),
  }),
  `<ellipse cx="${at([26, 0, 29])[0].toFixed(1)}" cy="${at([26, 0, 29])[1].toFixed(1)}" rx="22" ry="9" fill="rgba(31,42,36,.10)" filter="blur(2px)"/>`,
].join("");
put("bench.shelf", [0, 0, 27], shelfSvg, [A.slab(SHELF, 25, 4, { name: "bench.shelf" }, 4)]);

const RIGHT_RAIL = { x: 92.8, y: -36.8, w: 5.2, d: 73.6, r: 1 };
const LEFT_RAIL = { x: -98, y: -36.8, w: 5.2, d: 73.6, r: 1 };
const railsSvg = [
  S(k.slabOf(RIGHT_RAIL, 23, 2, P, 2, 0.3), { tone: "mid", className: "wood" }),
  S(k.slabOf(LEFT_RAIL, 23, 2, P, 2, 0.3), { tone: "mid", className: "wood" }),
].join("");
put("bench.rails", [0, 0, 24], railsSvg, [
  A.slab(RIGHT_RAIL, 23, 2, { name: "bench.rail" }, 2),
  A.slab(LEFT_RAIL, 23, 2, { name: "bench.rail" }, 2),
]);

const topSvgParts = [
  S(k.slabOf(BENCH, 73, TOP_H, P, 8, 1.2), {
    tone: "mid",
    className: "wood",
    crease: "none",
    inner: L(k.sideSeam(BENCH, 76, P, 8), { tone: "faint" }),
  }),
  L(k.planOutline(k.insetPlan(BENCH, 6), 80, P, 8), { tone: "faint" }),
  `<ellipse cx="${at([POT[0], POT[1], 80])[0].toFixed(1)}" cy="${(at([POT[0], POT[1], 80])[1] + 3).toFixed(1)}" rx="42" ry="14" fill="rgba(31,42,36,.14)" filter="blur(3px)"/>`,
];
for (const [x, y] of k.corners(BENCH, 10)) {
  topSvgParts.push(L(k.ring(x, y, 2.2, 80, P, 16), { tone: "lo" }));
}
topSvgParts.push(D(k.corners(BENCH, 10).map(([x, y]) => at([x, y, 80])), { size: 0.5, tone: "mid" }));
put("bench.top", [0, 0, 76], topSvgParts.join(""), [A.slab(BENCH, 73, TOP_H, { name: "bench.top" }, 8)]);

const stripSvg = [
  S(k.slabOf(STRIP, 80, 0.6, P, 2), { tone: "lo", crease: "none" }),
  L(k.planOutline(STRIP, 80.62, P, 3), { tone: "lo" }),
  L(k.topTicks(-34, 34, 4, 5, 99, 80.62, [-4, -6], P, "y").minor, { tone: "lo", free: true }),
  L(k.topTicks(-34, 34, 4, 5, 99, 80.62, [-4, -6], P, "y").major, { tone: "mid", free: true }),
].join("");
put("ruler.strip", [95, 0, 80.3], stripSvg, [A.slab(STRIP, 80, 0.6, { name: "ruler.strip" }, 2)]);

const labelSvg = [
  S(k.slabOf(LABEL, 80, 0.8, P, 2), { tone: "lo", crease: "none" }),
  k.faceTextSvg(
    k.topMatrix([LABEL.x + LABEL.w / 2, LABEL.y + LABEL.d / 2], 80.8, P, "x"),
    "AKU TANI · UJI TUMBUH",
    { size: 4, tone: "hi", anchor: "middle" },
  ),
].join("");
put("label.plate", [-52, 34.5, 80.4], labelSvg, [A.slab(LABEL, 80, 0.8, { name: "label.plate" }, 2)]);

put("rack", [-73, -14, 84], S(k.slabOf(RACK, 80, 8, P, 3, 0.8), { tone: "mid", className: "wood" }), [
  A.slab(RACK, 80, 8, { name: "rack" }, 3),
]);

for (let index = 0; index < 3; index++) {
  const name = R.nameFor("seed.card");
  const x = -91 + index * 12;
  const plan = { x, y: -12, w: 9, d: 1.8, r: 0.4 };
  const svg = S(k.slabOf(plan, 88, 32, P, 2, 0.3), { tone: "hi", lit: index === 0 });
  put(name, [x + 4.5, -11, 104], svg, [A.slab(plan, 88, 32, { name }, 2)]);
}

const potProfile = [[0, 18], [2, 18, 1], [8, 20, 1], [24, 27, 1], [30, 28, 1], [32, 28]];
const potFrame = G.frameOf([POT[0], POT[1], POT_Z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const potPaths = G.solidOf(potProfile, potFrame, P, { steps: 56, smooth: false });
const potTop = POT_Z + 32;
const potSvg = [
  S(potPaths, { tone: "hi", className: "pot", crease: "none" }),
  `<path d="${k.ring(POT[0], POT[1], 24, potTop + 0.2, P, 44)}" fill="#4a3728" stroke="#2e4a32" stroke-width="1"/>`,
  L(k.ring(POT[0], POT[1], 28.2, potTop + 0.1, P, 48), { tone: "mid" }),
].join("");
put("pot.saucer", [POT[0], POT[1], 80.3], S(k.cylinder(POT[0], POT[1], 31, 80, 0.6, P, 48), { tone: "lo", className: "saucer" }), [
  A.cylinder(POT[0], POT[1], 31, 80, 0.6, { name: "pot.saucer" }),
]);
put("pot", [POT[0], POT[1], POT_Z + 16], potSvg, [
  A.solid(potFrame, [[0, 18], [2, 18], [8, 20], [24, 27], [30, 28], [32, 28]], { name: "pot" }),
]);

const stackSvg = [29, 32.5, 36].map((z) => S(k.cylinder(26, 0, 10, z, 3.5, P, 24), { tone: "hi", className: "pot" })).join("");
put("spare.pots", [26, 0, 34], stackSvg, [
  A.cylinder(26, 0, 10, 29, 3.5, { name: "spare.pot" }),
  A.cylinder(26, 0, 10, 32.5, 3.5, { name: "spare.pot" }),
  A.cylinder(26, 0, 10, 36, 3.5, { name: "spare.pot" }),
]);

const postSvg = [
  S(k.cylinder(84, 14, 3.6, 80, 3, P, 20), { tone: "lo" }),
  S(k.cylinder(84, 14, 2.4, 83, 25, P, 20), { tone: "mid" }),
  S(k.cylinder(84, 14, 3.4, 108, 2.5, P, 20), { tone: "lo" }),
].join("");
put("stand.post", [84, 14, 95], postSvg, [
  A.cylinder(84, 14, 3.6, 80, 3, { name: "stand.base" }),
  A.cylinder(84, 14, 2.4, 83, 25, { name: "stand.post" }),
  A.cylinder(84, 14, 3.4, 108, 2.5, { name: "stand.collar" }),
]);

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const groundHalo = `<path class="iso-halo" d="${k.haloOf(BENCH, 0, 0.1, P)}"/>`;

const stem = at([POT[0], POT[1], potTop]);
const stemTop = at([POT[0], POT[1], potTop + 40]);
const plant = [
  L(k.rise(POT, potTop, potTop + 40, P), { tone: "lit", className: "stem", free: true }),
  D([stemTop], { size: 2.2, tone: "mid" }),
];
[
  [-16, -9, 14.5, 5.6, -34, "#5c8a33"],
  [13, -17, 13.5, 5.2, 28, "#6e9b3e"],
  [20, 0, 12.4, 4.9, 58, "#5c8a33"],
  [-8, -27, 10.6, 4.3, -12, "#6e9b3e"],
].forEach(([dx, dy, rx, ry, rot, fill]) => {
  const c = at([POT[0], POT[1], potTop + 28]);
  plant.push(`<ellipse cx="${(c[0] + dx).toFixed(1)}" cy="${(c[1] + dy).toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${(c[0] + dx).toFixed(1)} ${(c[1] + dy).toFixed(1)})" fill="${fill}" stroke="#2e4a32" stroke-width="0.8"/>`);
});

const armFrom = at([84, 14, 109]);
const armTo = [560, 215];
const instrument = [
  `<path d="${k.pathOf([armFrom, [armFrom[0] + 54, armFrom[1] + 12], armTo])}" fill="none" stroke="#2e4a32" stroke-width="2.4" stroke-linecap="round"/>`,
  `<rect x="550" y="206" width="16" height="16" rx="4" fill="#d9c7aa" stroke="#435e19" stroke-width="1"/>`,
  `<rect x="566" y="56" width="280" height="200" rx="18" fill="rgba(31,42,36,.08)"/>`,
  `<rect x="560" y="50" width="280" height="200" rx="18" fill="#f1f5e7" stroke="#435e19" stroke-width="1.4"/>`,
];
for (const [x, y] of [[572, 62], [828, 62], [572, 238], [828, 238]]) {
  instrument.push(`<circle cx="${x}" cy="${y}" r="2.4" fill="#d9c7aa" stroke="#2e4a32" stroke-width="0.8"/>`);
}
instrument.push(`<text x="580" y="74" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="7.2" font-weight="800" letter-spacing=".8" fill="#435e19">AKU TANI · UJI TUMBUH</text>`);
instrument.push(`<circle id="lamp-glow" data-lamp-glow="status" cx="820" cy="66" r="10" fill="rgba(79,122,43,.16)"/>`);
instrument.push(`<circle id="lamp" data-lamp="status" cx="820" cy="66" r="5" fill="#4f7a2b" stroke="#435e19" stroke-width="0.8"/>`);

const START = 150;
const SWEEP = 240;
const polar = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const angleFor = (value, dial) => START + ((value - dial.min) / (dial.max - dial.min)) * SWEEP;
const arcD = (cx, cy, r, a0, a1) => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

for (const dial of DIALS) {
  instrument.push(`<circle cx="${dial.cx}" cy="${dial.cy}" r="${dial.r + 6}" fill="#fbf8f0" stroke="#435e19" stroke-width="1.2"/>`);
  instrument.push(`<circle cx="${dial.cx}" cy="${dial.cy}" r="${dial.r - 1}" fill="none" stroke="#d9c7aa" stroke-width="0.8"/>`);
  for (let i = 0; i <= 12; i++) {
    const angle = START + i * 20;
    const [x0, y0] = polar(dial.cx, dial.cy, dial.r - 5, angle);
    const [x1, y1] = polar(dial.cx, dial.cy, dial.r + 1, angle);
    instrument.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#2e4a32" stroke-width="${i % 3 === 0 ? 1 : 0.55}" opacity="0.7"/>`);
  }
  const initial = dial.id === "temp"
    ? [angleFor(STATES[0].temp[0], dial), angleFor(STATES[0].temp[1], dial)]
    : [angleFor(STATES[0].hum[0], dial), angleFor(STATES[0].hum[1], dial)];
  instrument.push(`<path class="dial-track" d="${arcD(dial.cx, dial.cy, dial.r - 3, START, START + SWEEP)}" fill="none" stroke-width="6" stroke-linecap="round"/>`);
  instrument.push(`<path id="arc-${dial.id}" data-arc="${dial.id}" class="dial-arc" d="${arcD(dial.cx, dial.cy, dial.r - 3, initial[0], initial[1])}" fill="none" stroke-width="6" stroke-linecap="round"/>`);
  const range = dial.id === "temp" ? STATES[0].temp : STATES[0].hum;
  const sample = dial.id === "temp" ? STATES[0].sampleTemp : STATES[0].sampleHum;
  const idealDeg = angleFor((range[0] + range[1]) / 2, dial) + 90;
  const sampleDeg = angleFor(sample, dial) + 90;
  instrument.push(`<g id="ideal-${dial.id}" data-needle-ideal="${dial.id}" style="transform-origin:${dial.cx}px ${dial.cy}px;transform:rotate(${idealDeg}deg)"><path class="needle-ideal" d="M${dial.cx} ${dial.cy} L${dial.cx} ${dial.cy - (dial.r - 14)}" fill="none" stroke-width="2" stroke-dasharray="2 2"/><circle cx="${dial.cx}" cy="${dial.cy - (dial.r - 14)}" r="1.8" fill="#8a6a3a"/></g>`);
  instrument.push(`<g id="sample-${dial.id}" data-needle-sample="${dial.id}" style="transform-origin:${dial.cx}px ${dial.cy}px;transform:rotate(${sampleDeg}deg)"><path class="needle-sample" d="M${dial.cx} ${dial.cy} L${dial.cx} ${dial.cy - (dial.r - 9)}" fill="none" stroke-width="3"/><circle cx="${dial.cx}" cy="${dial.cy - (dial.r - 9)}" r="2.4" fill="#435e19"/></g>`);
  instrument.push(`<circle cx="${dial.cx}" cy="${dial.cy}" r="3.2" fill="#2e4a32"/>`);
  instrument.push(`<text x="${dial.cx}" y="${dial.cy + dial.r + 20}" text-anchor="middle" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="6.8" font-weight="800" letter-spacing=".7" fill="#2e4a32">${dial.label}</text>`);
}

const bodyString = [
  groundHalo,
  ...R.items.map((item) => item.svg),
  ...plant,
  ...instrument,
].join("");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Meja uji tumbuh AkuTani: meja semai dengan rak kartu tanaman, pot bibit, dan dua dial kuningan yang membandingkan rentang suhu dan kelembapan tanaman dengan kondisi contoh 31 derajat Celsius dan 78 persen.",
  body: bodyString,
});

const live = `
const DIALS = __DIALS__;
const STATES = __STATES__;
const START = 150, SWEEP = 240;
const polar = (cx, cy, r, deg) => {
  const a = deg * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const angleFor = (value, dial) => START + ((value - dial.min) / (dial.max - dial.min)) * SWEEP;
const arcD = (cx, cy, r, a0, a1) => {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return "M " + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " A " + r + " " + r + " 0 " + large + " 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
};
const setNeedle = (id, deg, cx, cy) => {
  const node = document.getElementById(id);
  node.style.transformOrigin = cx + "px " + cy + "px";
  node.style.transform = "rotate(" + deg + "deg)";
};
const apply = (index) => {
  const state = STATES[index];
  const temp = DIALS[0], hum = DIALS[1];
  const t0 = angleFor(state.temp[0], temp), t1 = angleFor(state.temp[1], temp);
  document.getElementById("arc-temp").setAttribute("d", arcD(temp.cx, temp.cy, temp.r - 3, t0, t1));
  setNeedle("ideal-temp", angleFor((state.temp[0] + state.temp[1]) / 2, temp) + 90, temp.cx, temp.cy);
  setNeedle("sample-temp", angleFor(state.sampleTemp, temp) + 90, temp.cx, temp.cy);
  const h0 = angleFor(state.hum[0], hum), h1 = angleFor(state.hum[1], hum);
  document.getElementById("arc-hum").setAttribute("d", arcD(hum.cx, hum.cy, hum.r - 3, h0, h1));
  setNeedle("ideal-hum", angleFor((state.hum[0] + state.hum[1]) / 2, hum) + 90, hum.cx, hum.cy);
  setNeedle("sample-hum", angleFor(state.sampleHum, hum) + 90, hum.cx, hum.cy);
  document.getElementById("lamp").setAttribute("fill", state.ok ? "#4f7a2b" : "#b7791f");
  document.getElementById("lamp-glow").setAttribute("fill", state.ok ? "rgba(79,122,43,.16)" : "rgba(183,121,31,.18)");
  const dot = document.getElementById("readoutDot");
  dot.style.background = state.ok ? "#4f7a2b" : "#b7791f";
  document.getElementById("readoutName").textContent = state.name;
  document.getElementById("readoutValue").textContent = state.sampleTemp + "°C · " + state.sampleHum + "% RH";
  const status = document.getElementById("readoutStatus");
  status.textContent = state.status;
  status.className = "status " + (state.ok ? "ok" : "warn");
  document.getElementById("note").textContent = state.note;
  document.querySelectorAll(".chip").forEach((chip, i) => { chip.classList.toggle("active", i === index); chip.setAttribute("aria-pressed", String(i === index)); });
};
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => apply(Number(chip.dataset.i)));
});
apply(0);
`;
const script = live.replace("__DIALS__", JSON.stringify(DIALS)).replace("__STATES__", JSON.stringify(STATES));

const FIGURE_CSS = `
  .iso[data-theme="light"]{
    --anatomy-page:#f5f5f3;
    --anatomy-card:#ffffff;
    --anatomy-text:#1f2a24;
    --anatomy-strong:#1f2a24;
    --anatomy-muted:#6b746d;
    --anatomy-paper:#fbfbf9;
    --anatomy-face:#ffffff;
    --anatomy-top:#ffffff;
    --anatomy-shade-0:#deded8;
    --anatomy-shade-1:#e7e7e1;
    --anatomy-shade-2:#efefe9;
    --anatomy-shade-3:#f6f6f1;
    --anatomy-lit-top:#e4f0c2;
    --anatomy-lit-shade:#c9dfa0;
    --anatomy-hi:#1f2a24;
    --anatomy-mid:#6b746d;
    --anatomy-lo:#8a928b;
    --anatomy-faint:#d4d4d6;
    --anatomy-lit:#435e19;
    --anatomy-halo:#8a8a80;
    --anatomy-halo-opacity:.3;
    --anatomy-dot:#3a3a3e;
    --anatomy-green:#435e19;
  }
  .dial-track{stroke:#e4f0c2;opacity:.7}
  .dial-arc{stroke:#435e19;opacity:.95}
  .needle-ideal{stroke:#8a6a3a}
  .needle-sample{stroke:#435e19}
  #ideal-temp,#ideal-hum,#sample-temp,#sample-hum{transition:transform .55s cubic-bezier(.32,.72,0,1)}
  .wood .iso-fill{fill:#e6d6b8}
  .wood .iso-shade[data-shade="0"]{fill:#c9b08a}
  .wood .iso-shade[data-shade="1"]{fill:#d4bd98}
  .wood .iso-shade[data-shade="2"]{fill:#dfcaa8}
  .wood .iso-shade[data-shade="3"]{fill:#ead8b8}
  .wood .iso-top{fill:#f2e4c9}
  .pot .iso-fill{fill:#c9774f}
  .pot .iso-shade[data-shade="0"]{fill:#a86145}
  .pot .iso-shade[data-shade="1"]{fill:#b56c4c}
  .pot .iso-shade[data-shade="2"]{fill:#c47a58}
  .pot .iso-shade[data-shade="3"]{fill:#d18a63}
  .pot .iso-top{fill:#d98a5f}
  .pot .iso-shade,.pot .iso-top{stroke:none}
  .saucer .iso-fill{fill:#b56c4c}
  .saucer .iso-top{fill:#c47a58}
  .saucer .iso-shade[data-shade="0"]{fill:#a86145}
  .saucer .iso-shade[data-shade="1"]{fill:#b56c4c}
  .saucer .iso-shade[data-shade="2"]{fill:#c47a58}
  .saucer .iso-shade[data-shade="3"]{fill:#d18a63}
  .stem{stroke-width:2.4px}
`;

const body = `
<style>
  .iso[data-theme="light"]{
    --anatomy-page:#f5f5f3;
    --anatomy-card:#ffffff;
    --anatomy-text:#1f2a24;
    --anatomy-strong:#1f2a24;
    --anatomy-muted:#6b746d;
    --anatomy-paper:#fbfbf9;
    --anatomy-face:#ffffff;
    --anatomy-top:#ffffff;
    --anatomy-shade-0:#deded8;
    --anatomy-shade-1:#e7e7e1;
    --anatomy-shade-2:#efefe9;
    --anatomy-shade-3:#f6f6f1;
    --anatomy-lit-top:#e4f0c2;
    --anatomy-lit-shade:#c9dfa0;
    --anatomy-hi:#1f2a24;
    --anatomy-mid:#6b746d;
    --anatomy-lo:#8a928b;
    --anatomy-faint:#d4d4d6;
    --anatomy-lit:#435e19;
    --anatomy-halo:#8a8a80;
    --anatomy-halo-opacity:.3;
    --anatomy-dot:#3a3a3e;
    --anatomy-green:#435e19;
  }
  .iso-page{width:min(1180px,100% - 32px);margin:32px auto 64px}
  .board{background:#f5f5f3;border:1px solid rgba(31,42,36,.12);border-radius:26px;overflow:hidden;box-shadow:0 24px 60px rgba(31,42,36,.12)}
  .topbar{display:flex;justify-content:space-between;gap:16px;padding:14px 22px;background:#ecece5;border-bottom:1px solid rgba(31,42,36,.1);color:#8a928b;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
  .section{padding:44px 34px 38px}
  .layout{display:grid;grid-template-columns:.82fr 1.18fr;gap:38px;align-items:center;max-width:1060px;margin:0 auto}
  .layout>*{min-width:0}
  .eyebrow{margin:0 0 16px;color:#435e19;font-size:10px;font-weight:800;letter-spacing:.16em}
  h2{margin:0;font-size:clamp(30px,4vw,50px);line-height:1.02;letter-spacing:-.04em;color:#1f2a24}
  h2 em{font-style:normal;color:#435e19}
  .lede{margin:20px 0 0;max-width:34ch;color:#3f4a43;font-size:14px;line-height:1.65}
  .points{list-style:none;padding:0;margin:26px 0 0;display:grid;gap:14px}
  .points li{display:grid;grid-template-columns:26px 1fr;gap:10px;align-items:start}
  .points .n{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;background:#e4f0c2;color:#2e4a32;font-size:10px;font-weight:800}
  .points strong{display:block;font-size:13px;color:#1f2a24}
  .points p{margin:2px 0 0;font-size:12px;line-height:1.5;color:#6b746d}
  .cta{display:inline-flex;align-items:center;gap:10px;margin-top:26px;padding:12px 18px 12px 20px;border-radius:999px;background:#1f2a24;color:#fff;text-decoration:none;font-size:12px;font-weight:700}
  .cta span{font-size:15px}
  .fine{margin:14px 0 0;max-width:36ch;font-size:10px;line-height:1.55;color:#8a928b}
  .figure-card{background:#fff;border:1px solid #e7e8e0;border-radius:26px;padding:14px 14px 16px;box-shadow:0 1px 2px rgba(31,42,36,.04);min-width:0}
  .figure-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:4px 6px 8px;color:#8a928b;font-size:9px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
  .figure-card svg{display:block;width:100%;height:auto;overflow:visible}
  .dial-track{stroke:#e4f0c2;opacity:.7}
  .dial-arc{stroke:#435e19;opacity:.95}
  .needle-ideal{stroke:#8a6a3a}
  .needle-sample{stroke:#435e19}
  #ideal-temp,#ideal-hum,#sample-temp,#sample-hum{transition:transform .55s cubic-bezier(.32,.72,0,1)}
  .wood .iso-fill{fill:#e6d6b8}
  .wood .iso-shade[data-shade="0"]{fill:#c9b08a}
  .wood .iso-shade[data-shade="1"]{fill:#d4bd98}
  .wood .iso-shade[data-shade="2"]{fill:#dfcaa8}
  .wood .iso-shade[data-shade="3"]{fill:#ead8b8}
  .wood .iso-top{fill:#f2e4c9}
  .pot .iso-fill{fill:#c9774f}
  .pot .iso-shade[data-shade="0"]{fill:#a86145}
  .pot .iso-shade[data-shade="1"]{fill:#b56c4c}
  .pot .iso-shade[data-shade="2"]{fill:#c47a58}
  .pot .iso-shade[data-shade="3"]{fill:#d18a63}
  .pot .iso-top{fill:#d98a5f}
  .pot .iso-shade,.pot .iso-top{stroke:none}
  .saucer .iso-fill{fill:#b56c4c}
  .saucer .iso-top{fill:#c47a58}
  .saucer .iso-shade[data-shade="0"]{fill:#a86145}
  .saucer .iso-shade[data-shade="1"]{fill:#b56c4c}
  .saucer .iso-shade[data-shade="2"]{fill:#c47a58}
  .saucer .iso-shade[data-shade="3"]{fill:#d18a63}
  .stem{stroke-width:2.4px}
  .readout{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:4px 4px 0;padding:12px 14px;border:1px solid #e7e8e0;border-radius:16px;background:#fbfbf9}
  .readout .dot{width:8px;height:8px;border-radius:999px;background:#4f7a2b;flex:0 0 auto}
  .readout strong{font-size:13px;letter-spacing:-.01em}
  .readout .value{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:11px;color:#6b746d}
  .status{margin-left:auto;padding:4px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.03em}
  .status.ok{background:#e6f2d4;color:#35561a}
  .status.warn{background:#f6e8cd;color:#7a4f10}
  .note{margin:8px 4px 0;font-size:10.5px;line-height:1.5;color:#8a928b}
  .chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 4px 0}
  .chip{flex:1 1 0;min-width:110px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:9px 11px;border:1px solid #e7e8e0;border-radius:12px;background:#fbfbf9;color:#1f2a24;font-family:inherit;text-align:left;cursor:pointer;transition:border-color .2s,background .2s,transform .2s}
  .chip:hover{border-color:#c8d0b7;transform:translateY(-1px)}
  .chip.active{border-color:#8aa35a;background:#f1f6e5;box-shadow:inset 0 0 0 1px #8aa35a}
  .chip span{font-size:11px;font-weight:800}
  .chip small{font-size:9.5px;color:#8a928b;font-weight:600}
  .legend{display:flex;flex-wrap:wrap;gap:12px 18px;margin:12px 4px 0;padding-top:10px;border-top:1px solid #e7e8e0;color:#8a928b;font-size:9.5px;font-weight:600}
  .legend span{display:inline-flex;align-items:center;gap:6px}
  .legend i{display:inline-block;width:14px;height:4px;border-radius:999px}
  .legend .arc{background:#435e19}
  .legend .ideal{background:#8a6a3a;height:2px}
  .legend .sample{background:#435e19;height:2px}
  .hint{margin:8px 4px 0;font-size:9.5px;color:#8a928b}
  @media (max-width:880px){
    .section{padding:30px 20px 26px}
    .layout{grid-template-columns:1fr;gap:26px}
    .lede,.points,.cta,.fine{max-width:none}
    .chips{gap:6px}
    .chips .chip{min-width:0;flex:1 1 calc(33.333% - 4px);padding:8px}
    .chip span{font-size:10px}
    .chip small{font-size:8.5px}
    .figure-head{font-size:8px;letter-spacing:.08em}
  }
  @media (max-width:560px){
    .topbar{padding:12px 16px;font-size:8.5px;letter-spacing:.1em}
    .topbar span:last-child{display:none}
    .section{padding:24px 16px 22px}
    .layout{gap:22px}
    .figure-head span:last-child{display:none}
  }
  @media (prefers-reduced-motion:reduce){
    #ideal-temp,#ideal-hum,#sample-temp,#sample-hum{transition:none}
    .chip{transition:none}
  }
</style>
<div class="board">
  <div class="topbar"><span>AkuTani · standalone sketch</span><span>Meja Uji Tumbuh / v0</span></div>
  <section class="section">
    <div class="layout">
      <div class="copy">
        <p class="eyebrow">CARA KERJA</p>
        <h2>Bukan menebak.<br /><em>Mencocokkan.</em></h2>
        <p class="lede">Kebutuhan tanaman di satu sisi, iklim di sekitarmu di sisi lain. Aku Tani menunjukkan apa yang sudah sesuai dan apa yang perlu disiapkan sebelum mulai menanam.</p>
        <ul class="points">
          <li><span class="n">01</span><div><strong>Pilih tanaman</strong><p>Kangkung, cabai, atau pakcoy dari rak.</p></div></li>
          <li><span class="n">02</span><div><strong>Bandingkan kebutuhan</strong><p>Lihat rentang suhu dan kelembapan yang ideal.</p></div></li>
          <li><span class="n">03</span><div><strong>Ambil keputusan</strong><p>Tahu mana yang sudah sesuai dan mana yang perlu naungan.</p></div></li>
        </ul>
        <a class="cta" href="#" onclick="return false">Cek kecocokan tanamanmu <span>→</span></a>
        <p class="fine">Ilustrasi dengan data contoh. Hasil sesungguhnya menyesuaikan lokasi, cuaca, dan perawatan.</p>
      </div>
      <div class="figure-card">
        <div class="figure-head"><span>Meja Uji Tumbuh</span><span>Contoh: Tangerang · 31°C · 78% RH</span></div>
        ${svg}
        <div class="readout" aria-live="polite">
          <span class="dot" id="readoutDot"></span>
          <strong id="readoutName">Kangkung</strong>
          <span class="value" id="readoutValue">31°C · 78% RH</span>
          <span class="status ok" id="readoutStatus">Sesuai</span>
        </div>
        <p class="note" id="note">Suhu dan kelembapan berada di rentang.</p>
        <div class="chips" role="group" aria-label="Pilih tanaman contoh">
          <button class="chip active" data-i="0" aria-pressed="true"><span>Kangkung</span><small>24–32°C · 60–85%</small></button>
          <button class="chip" data-i="1" aria-pressed="false"><span>Cabai</span><small>21–30°C · 60–80%</small></button>
          <button class="chip" data-i="2" aria-pressed="false"><span>Pakcoy</span><small>18–28°C · 60–80%</small></button>
        </div>
        <div class="legend">
          <span><i class="arc"></i>Busur = rentang aman</span>
          <span><i class="ideal"></i>Jarum krem = titik ideal</span>
          <span><i class="sample"></i>Jarum hijau = kondisi contoh</span>
        </div>
        <p class="hint">Klik kartu di atas untuk melihat state lain.</p>
      </div>
    </div>
  </section>
</div>
`;

A.auditOrExit(R, P);

const staticSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg iso" data-theme="light" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="Meja Uji Tumbuh AkuTani: meja semai dengan rak kartu tanaman, pot bibit, dan dua dial yang membandingkan kebutuhan tanaman dengan kondisi contoh."><style>${k.ISO_CSS}${FIGURE_CSS}</style>${bodyString}</svg>`;

const cardSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg iso" data-theme="light" viewBox="0 0 1000 760" width="1000" height="760" role="img" aria-label="Kartu Meja Uji Tumbuh AkuTani dengan contoh Kangkung: 31 derajat Celsius, 78 persen kelembapan, sesuai."><style>${k.ISO_CSS}${FIGURE_CSS}</style>
  <rect x="0.75" y="0.75" width="998.5" height="758.5" rx="28" fill="#ffffff" stroke="#e7e8e0" stroke-width="1.5"/>
  <text x="50" y="46" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1.4" fill="#8a928b">MEJA UJI TUMBUH</text>
  <text x="950" y="46" text-anchor="end" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="9" font-weight="700" letter-spacing="1.2" fill="#8a928b">CONTOH: TANGERANG · 31°C · 78% RH</text>
  <g transform="translate(50 70)">${bodyString}</g>
  <rect x="50" y="620" width="900" height="64" rx="16" fill="#fbfbf9" stroke="#e7e8e0"/>
  <circle cx="78" cy="652" r="4" fill="#4f7a2b"/>
  <text x="94" y="657" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="16" font-weight="800" fill="#1f2a24">Kangkung</text>
  <text x="190" y="656" font-family="ui-monospace, SF Mono, Menlo, Consolas, monospace" font-size="13" fill="#6b746d">31°C · 78% RH</text>
  <rect x="880" y="638" width="54" height="26" rx="13" fill="#e6f2d4"/>
  <text x="907" y="655" text-anchor="middle" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="10" font-weight="800" fill="#35561a">Sesuai</text>
  <text x="94" y="673" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#8a928b">Suhu dan kelembapan berada di rentang.</text>
  <line x1="50" y1="712" x2="66" y2="712" stroke="#435e19" stroke-width="4" stroke-linecap="round"/>
  <text x="72" y="716" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="10" font-weight="600" fill="#8a928b">Busur = rentang aman</text>
  <line x1="220" y1="712" x2="236" y2="712" stroke="#8a6a3a" stroke-width="2" stroke-linecap="round"/>
  <text x="242" y="716" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="10" font-weight="600" fill="#8a928b">Jarum krem = titik ideal</text>
  <line x1="420" y1="712" x2="436" y2="712" stroke="#435e19" stroke-width="2" stroke-linecap="round"/>
  <text x="442" y="716" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="10" font-weight="600" fill="#8a928b">Jarum hijau = kondisi contoh</text>
  <text x="950" y="746" text-anchor="end" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="9.5" fill="#8a928b">Ilustrasi dengan data contoh.</text>
</svg>`;

const page = k.pageHtml({
  title: "AkuTani — Meja Uji Tumbuh",
  theme: "light",
  body,
  script,
  width: 1180,
});
const doc = page.replace('<html lang="en">', '<html lang="id">');

writeFileSync(join(HERE, "meja-uji-tumbuh.html"), doc);
mkdirSync(join(HERE, "export"), { recursive: true });
writeFileSync(join(HERE, "export", "meja-uji-tumbuh.svg"), staticSvg);
writeFileSync(join(HERE, "export", "meja-uji-tumbuh-card.svg"), cardSvg);
mkdirSync(join(HERE, "react"), { recursive: true });
writeFileSync(join(HERE, "react", "figure.ts"), `// Generated by build.mjs. Do not edit by hand.\nexport const FIGURE_SVG = ${JSON.stringify(staticSvg)};\nexport const SVG_WIDTH = ${WIDTH};\nexport const SVG_HEIGHT = ${HEIGHT};\n`);
console.log("wrote meja-uji-tumbuh.html");
console.log("wrote export/meja-uji-tumbuh.svg");
console.log("wrote export/meja-uji-tumbuh-card.svg");
console.log("wrote react/figure.ts");
