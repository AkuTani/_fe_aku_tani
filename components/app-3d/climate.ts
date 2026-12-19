import * as THREE from "three";
import type { ClimateState } from "@/components/landing/world/chapters";

export type AtmosphereInput = {
  description?: string | null;
  temp?: number | null;
  humidity?: number | null;
  wind?: number | null;
  rain?: number | null;
  cloudCover?: number | null;
  hour?: number | null;
};

export type WeatherKind = "clear" | "partly" | "overcast" | "rain";

type Keyframe = {
  hour: number;
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  fog: string;
  fogDensity: number;
  sunColor: string;
  sunEl: number;
  sunIntensity: number;
  sunGlow: number;
  sunOpacity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  waterDeep: string;
  cloudCover: number;
  cloudColor: string;
  wind: number;
  mist: number;
  motes: number;
  exposure: number;
};

const KEYFRAMES: Keyframe[] = [
  {
    hour: 0,
    skyTop: "#0d1a2b",
    skyHorizon: "#243a4a",
    skyBottom: "#16232e",
    fog: "#1c2a33",
    fogDensity: 0.01,
    sunColor: "#bcd3e8",
    sunEl: 0.62,
    sunIntensity: 0.55,
    sunGlow: 0.12,
    sunOpacity: 0.36,
    hemiSky: "#33465a",
    hemiGround: "#1f2a20",
    hemiIntensity: 0.58,
    waterDeep: "#14251f",
    cloudCover: 0.24,
    cloudColor: "#3a4b58",
    wind: 0.14,
    mist: 0.34,
    motes: 0.66,
    exposure: 0.72,
  },
  {
    hour: 4.8,
    skyTop: "#1a2a41",
    skyHorizon: "#4a4a5c",
    skyBottom: "#333848",
    fog: "#3b3f4c",
    fogDensity: 0.011,
    sunColor: "#f2b48a",
    sunEl: 0.12,
    sunIntensity: 0.75,
    sunGlow: 0.35,
    sunOpacity: 0.42,
    hemiSky: "#4a5a72",
    hemiGround: "#283226",
    hemiIntensity: 0.6,
    waterDeep: "#1a2a27",
    cloudCover: 0.3,
    cloudColor: "#6b6476",
    wind: 0.15,
    mist: 0.46,
    motes: 0.58,
    exposure: 0.78,
  },
  {
    hour: 6.6,
    skyTop: "#3f647c",
    skyHorizon: "#f0b27a",
    skyBottom: "#dfc7ad",
    fog: "#d1b9a0",
    fogDensity: 0.0072,
    sunColor: "#ffbb7a",
    sunEl: 0.22,
    sunIntensity: 1.9,
    sunGlow: 0.78,
    sunOpacity: 0.9,
    hemiSky: "#aecbdb",
    hemiGround: "#647544",
    hemiIntensity: 0.84,
    waterDeep: "#2a4235",
    cloudCover: 0.35,
    cloudColor: "#eec3a0",
    wind: 0.16,
    mist: 0.58,
    motes: 0.36,
    exposure: 0.95,
  },
  {
    hour: 9,
    skyTop: "#4f8ec0",
    skyHorizon: "#e3eee2",
    skyBottom: "#f2f5ee",
    fog: "#e4ede1",
    fogDensity: 0.0068,
    sunColor: "#fff2d2",
    sunEl: 0.68,
    sunIntensity: 2.55,
    sunGlow: 0.58,
    sunOpacity: 0.82,
    hemiSky: "#cfe6f5",
    hemiGround: "#6e7e4f",
    hemiIntensity: 1.0,
    waterDeep: "#2f5140",
    cloudCover: 0.3,
    cloudColor: "#ffffff",
    wind: 0.18,
    mist: 0.26,
    motes: 0.16,
    exposure: 1.0,
  },
  {
    hour: 13,
    skyTop: "#4a90c8",
    skyHorizon: "#e8f2e9",
    skyBottom: "#f5f7f2",
    fog: "#e6efe4",
    fogDensity: 0.0062,
    sunColor: "#fff6e0",
    sunEl: 1.04,
    sunIntensity: 2.85,
    sunGlow: 0.5,
    sunOpacity: 0.78,
    hemiSky: "#d8ecf8",
    hemiGround: "#73864f",
    hemiIntensity: 1.05,
    waterDeep: "#315645",
    cloudCover: 0.26,
    cloudColor: "#ffffff",
    wind: 0.2,
    mist: 0.2,
    motes: 0.08,
    exposure: 1.03,
  },
  {
    hour: 16.3,
    skyTop: "#4a86b8",
    skyHorizon: "#f2d7a8",
    skyBottom: "#f3e8d2",
    fog: "#e7d9bd",
    fogDensity: 0.0066,
    sunColor: "#ffd79b",
    sunEl: 0.6,
    sunIntensity: 2.55,
    sunGlow: 0.68,
    sunOpacity: 0.86,
    hemiSky: "#cfe3ee",
    hemiGround: "#6d7c4b",
    hemiIntensity: 0.95,
    waterDeep: "#31503d",
    cloudCover: 0.32,
    cloudColor: "#f7e6c8",
    wind: 0.19,
    mist: 0.24,
    motes: 0.3,
    exposure: 1.0,
  },
  {
    hour: 18.2,
    skyTop: "#31445f",
    skyHorizon: "#dd9860",
    skyBottom: "#b99c84",
    fog: "#a58d7c",
    fogDensity: 0.0084,
    sunColor: "#ffb26b",
    sunEl: 0.16,
    sunIntensity: 1.65,
    sunGlow: 0.85,
    sunOpacity: 0.9,
    hemiSky: "#8f9db0",
    hemiGround: "#4b4b38",
    hemiIntensity: 0.68,
    waterDeep: "#26352f",
    cloudCover: 0.42,
    cloudColor: "#c98f6a",
    wind: 0.17,
    mist: 0.42,
    motes: 0.55,
    exposure: 0.88,
  },
  {
    hour: 19.8,
    skyTop: "#1b2c44",
    skyHorizon: "#5d5568",
    skyBottom: "#3b3d4a",
    fog: "#464852",
    fogDensity: 0.0098,
    sunColor: "#e7a97d",
    sunEl: 0.07,
    sunIntensity: 0.8,
    sunGlow: 0.3,
    sunOpacity: 0.4,
    hemiSky: "#58667d",
    hemiGround: "#2e3628",
    hemiIntensity: 0.56,
    waterDeep: "#1c2a26",
    cloudCover: 0.32,
    cloudColor: "#565068",
    wind: 0.15,
    mist: 0.36,
    motes: 0.62,
    exposure: 0.78,
  },
  {
    hour: 24,
    skyTop: "#0d1a2b",
    skyHorizon: "#243a4a",
    skyBottom: "#16232e",
    fog: "#1c2a33",
    fogDensity: 0.01,
    sunColor: "#bcd3e8",
    sunEl: 0.62,
    sunIntensity: 0.55,
    sunGlow: 0.12,
    sunOpacity: 0.36,
    hemiSky: "#33465a",
    hemiGround: "#1f2a20",
    hemiIntensity: 0.58,
    waterDeep: "#14251f",
    cloudCover: 0.24,
    cloudColor: "#3a4b58",
    wind: 0.14,
    mist: 0.34,
    motes: 0.66,
    exposure: 0.72,
  },
];

function localHour(): number {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
}

function normalizeHour(value: number): number {
  if (!Number.isFinite(value)) return localHour();
  return ((value % 24) + 24) % 24;
}

export function inferWeatherKind(input: AtmosphereInput): WeatherKind {
  const text = (input.description ?? "").toLowerCase();
  const rain = typeof input.rain === "number" ? input.rain : null;
  const cloud = typeof input.cloudCover === "number" ? input.cloudCover : null;

  if (
    text.includes("hujan") ||
    text.includes("petir") ||
    text.includes("gerimis") ||
    (rain !== null && rain > 0.1)
  ) {
    return "rain";
  }
  if (
    text.includes("mendung") ||
    text.includes("kabut") ||
    (cloud !== null && cloud >= 85)
  ) {
    return "overcast";
  }
  if (
    text.includes("berawan") ||
    text.includes("cerah berawan") ||
    (cloud !== null && cloud >= 45)
  ) {
    return "partly";
  }
  if (text.includes("cerah") || cloud !== null || rain !== null) return "clear";
  return "partly";
}

export function applyAtmosphere(
  input: AtmosphereInput,
  out: ClimateState,
): void {
  const hour = normalizeHour(
    typeof input.hour === "number" ? input.hour : localHour(),
  );
  let index = 0;
  for (let i = 0; i < KEYFRAMES.length - 1; i += 1) {
    if (hour >= KEYFRAMES[i].hour && hour <= KEYFRAMES[i + 1].hour) {
      index = i;
      break;
    }
  }
  const a = KEYFRAMES[index];
  const b = KEYFRAMES[index + 1];
  const span = b.hour - a.hour || 1;
  const raw = THREE.MathUtils.clamp((hour - a.hour) / span, 0, 1);
  const t = raw * raw * (3 - 2 * raw);
  const mix = (x: number, y: number) => x + (y - x) * t;

  out.skyTop.set(a.skyTop).lerp(new THREE.Color(b.skyTop), t);
  out.skyHorizon.set(a.skyHorizon).lerp(new THREE.Color(b.skyHorizon), t);
  out.skyBottom.set(a.skyBottom).lerp(new THREE.Color(b.skyBottom), t);
  out.fogColor.set(a.fog).lerp(new THREE.Color(b.fog), t);
  out.fogDensity = mix(a.fogDensity, b.fogDensity);
  out.sunColor.set(a.sunColor).lerp(new THREE.Color(b.sunColor), t);
  out.sunIntensity = mix(a.sunIntensity, b.sunIntensity);
  out.sunGlow = mix(a.sunGlow, b.sunGlow);
  out.sunOpacity = mix(a.sunOpacity, b.sunOpacity);
  out.hemiSky.set(a.hemiSky).lerp(new THREE.Color(b.hemiSky), t);
  out.hemiGround.set(a.hemiGround).lerp(new THREE.Color(b.hemiGround), t);
  out.hemiIntensity = mix(a.hemiIntensity, b.hemiIntensity);
  out.waterDeep.set(a.waterDeep).lerp(new THREE.Color(b.waterDeep), t);
  out.cloudCover = mix(a.cloudCover, b.cloudCover);
  out.cloudColor.set(a.cloudColor).lerp(new THREE.Color(b.cloudColor), t);
  out.wind = mix(a.wind, b.wind);
  out.mist = mix(a.mist, b.mist);
  out.motes = mix(a.motes, b.motes);
  out.exposure = mix(a.exposure, b.exposure);
  out.rain = 0;

  const sunEl = mix(a.sunEl, b.sunEl);
  const dayT = THREE.MathUtils.smoothstep(hour, 5.4, 18.4);
  const azimuth = THREE.MathUtils.lerp(-0.95, 0.95, dayT);
  out.sunDir
    .set(
      Math.sin(azimuth) * Math.cos(sunEl),
      Math.sin(sunEl),
      -Math.cos(azimuth) * Math.cos(sunEl),
    )
    .normalize();

  const kind = inferWeatherKind(input);
  const cloudInput =
    typeof input.cloudCover === "number"
      ? THREE.MathUtils.clamp(input.cloudCover, 0, 100) / 100
      : null;
  const rainInput = typeof input.rain === "number" ? input.rain : null;
  const windInput = typeof input.wind === "number" ? input.wind : null;
  const temp = new THREE.Color();
  const daylight = THREE.MathUtils.clamp(
    (out.sunIntensity - 0.45) / 2.0,
    0,
    1,
  );
  const weatherLight = 0.34 + 0.66 * daylight;
  const tint = (target: THREE.Color, hex: string, amount: number) => {
    temp.set(hex).multiplyScalar(weatherLight);
    target.lerp(temp, amount);
  };
  const text = (input.description ?? "").toLowerCase();

  if (kind === "clear") {
    out.cloudCover = cloudInput !== null ? Math.min(cloudInput, 0.32) : Math.min(out.cloudCover, 0.28);
  } else if (kind === "partly") {
    out.cloudCover =
      cloudInput !== null ? THREE.MathUtils.clamp(cloudInput, 0.3, 0.86) : Math.max(out.cloudCover, 0.54);
    const light = 0.62 + 0.38 * weatherLight;
    tint(out.skyTop, "#93a7ae", 0.16 * light);
    tint(out.skyHorizon, "#dfe6df", 0.2 * light);
    tint(out.skyBottom, "#e4e9e2", 0.18 * light);
    tint(out.fogColor, "#d6ded8", 0.2 * light);
    tint(out.cloudColor, "#eef2ef", 0.4);
    out.sunGlow *= 0.74;
    out.sunOpacity *= 0.9;
    out.sunIntensity *= 0.94;
    out.hemiIntensity *= 0.97;
  } else if (kind === "overcast") {
    out.cloudCover =
      cloudInput !== null ? THREE.MathUtils.clamp(cloudInput, 0.72, 1) : 0.94;
    tint(out.skyTop, "#566a72", 0.66);
    tint(out.skyHorizon, "#b9c4be", 0.7);
    tint(out.skyBottom, "#cbd2cc", 0.64);
    tint(out.fogColor, "#aeb9b2", 0.7);
    tint(out.cloudColor, "#a7b2b1", 0.72);
    tint(out.waterDeep, "#2b3c36", 0.5);
    tint(out.sunColor, "#dbe4df", 0.72);
    out.sunIntensity *= 0.3;
    out.sunGlow *= 0.08;
    out.sunOpacity *= 0.14;
    out.hemiIntensity *= 0.9;
    out.exposure *= 0.96;
    out.mist = Math.max(out.mist, 0.48);
  } else {
    out.cloudCover = 1;
    tint(out.skyTop, "#36464e", 0.82);
    tint(out.skyHorizon, "#7c8c86", 0.84);
    tint(out.skyBottom, "#bcc5bd", 0.78);
    tint(out.fogColor, "#7c8b84", 0.86);
    tint(out.cloudColor, "#4f5c60", 0.86);
    tint(out.waterDeep, "#2a3c34", 0.6);
    tint(out.sunColor, "#dbe4df", 0.8);
    out.sunIntensity *= 0.24;
    out.sunGlow *= 0.04;
    out.sunOpacity *= 0.06;
    out.hemiIntensity *= 0.8;
    out.exposure *= 0.92;
    out.fogDensity = Math.max(out.fogDensity * 1.35, 0.009);
    out.mist = Math.max(out.mist, 0.55);
    const heavy = text.includes("lebat") || text.includes("petir") || (rainInput !== null && rainInput >= 6);
    const lightRain = text.includes("gerimis") || text.includes("ringan");
    out.rain = heavy
      ? 1
      : lightRain
        ? 0.5
        : rainInput !== null
          ? THREE.MathUtils.clamp(0.4 + rainInput * 0.12, 0.45, 1)
          : 0.82;
  }

  if (kind !== "rain") out.rain = 0;

  if (windInput !== null && windInput >= 0) {
    out.wind = THREE.MathUtils.clamp(0.12 + (windInput / 35) * 0.85, 0.1, 1);
  } else if (kind === "rain") {
    out.wind = Math.max(out.wind, 0.68);
  } else if (kind === "overcast") {
    out.wind = Math.max(out.wind, 0.32);
  } else if (kind === "partly") {
    out.wind = Math.max(out.wind, 0.22);
  }
}
