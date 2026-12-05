export type Dial = {
  id: "temp" | "hum";
  cx: number;
  cy: number;
  r: number;
  min: number;
  max: number;
  label: string;
};

export type PlantState = {
  name: string;
  temp: [number, number];
  hum: [number, number];
  sampleTemp: number;
  sampleHum: number;
  status: string;
  ok: boolean;
  note: string;
};

export const DIALS: Dial[] = [
  { id: "temp", cx: 640, cy: 145, r: 50, min: 10, max: 45, label: "SUHU °C" },
  { id: "hum", cx: 760, cy: 145, r: 50, min: 0, max: 100, label: "KELEMBAPAN %" },
];

export const STATES: PlantState[] = [
  {
    name: "Kangkung",
    temp: [24, 32],
    hum: [60, 85],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Sesuai",
    ok: true,
    note: "Suhu dan kelembapan berada di rentang.",
  },
  {
    name: "Cabai",
    temp: [21, 30],
    hum: [60, 80],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Perlu perhatian",
    ok: false,
    note: "Suhu 1°C di atas rentang. Kelembapan masih sesuai.",
  },
  {
    name: "Pakcoy",
    temp: [18, 28],
    hum: [60, 80],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Perlu naungan",
    ok: false,
    note: "Suhu 3°C di atas rentang. Pertimbangkan naungan saat siang.",
  },
];

const START = 150;
const SWEEP = 240;

const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

const angleFor = (value: number, dial: Dial): number =>
  START + ((value - dial.min) / (dial.max - dial.min)) * SWEEP;

const arcD = (cx: number, cy: number, r: number, a0: number, a1: number): string => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

const rotate = (node: SVGGElement | null, deg: number): void => {
  if (node) node.style.transform = `rotate(${deg}deg)`;
};

export const applyState = (svg: SVGSVGElement, state: PlantState): void => {
  const temp = DIALS[0];
  const hum = DIALS[1];

  const tempFrom = angleFor(state.temp[0], temp);
  const tempTo = angleFor(state.temp[1], temp);
  svg.querySelector<SVGPathElement>('[data-arc="temp"]')?.setAttribute(
    "d",
    arcD(temp.cx, temp.cy, temp.r - 3, tempFrom, tempTo),
  );
  rotate(
    svg.querySelector<SVGGElement>('[data-needle-ideal="temp"]'),
    angleFor((state.temp[0] + state.temp[1]) / 2, temp) + 90,
  );
  rotate(
    svg.querySelector<SVGGElement>('[data-needle-sample="temp"]'),
    angleFor(state.sampleTemp, temp) + 90,
  );

  const humFrom = angleFor(state.hum[0], hum);
  const humTo = angleFor(state.hum[1], hum);
  svg.querySelector<SVGPathElement>('[data-arc="hum"]')?.setAttribute(
    "d",
    arcD(hum.cx, hum.cy, hum.r - 3, humFrom, humTo),
  );
  rotate(
    svg.querySelector<SVGGElement>('[data-needle-ideal="hum"]'),
    angleFor((state.hum[0] + state.hum[1]) / 2, hum) + 90,
  );
  rotate(
    svg.querySelector<SVGGElement>('[data-needle-sample="hum"]'),
    angleFor(state.sampleHum, hum) + 90,
  );

  svg
    .querySelector<SVGCircleElement>('[data-lamp="status"]')
    ?.setAttribute("fill", state.ok ? "#4f7a2b" : "#b7791f");
  svg
    .querySelector<SVGCircleElement>('[data-lamp-glow="status"]')
    ?.setAttribute("fill", state.ok ? "rgba(79,122,43,.16)" : "rgba(183,121,31,.18)");
};
