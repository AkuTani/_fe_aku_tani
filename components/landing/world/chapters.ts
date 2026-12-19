import * as THREE from "three";

export type CameraWaypoint = {
  p: [number, number, number];
  t: [number, number, number];
  fov: number;
};

export const CAMERA_WAYPOINTS: CameraWaypoint[] = [
  { p: [0.0, 3.55, 15.8], t: [-0.5, 2.7, -12.0], fov: 42 },
  { p: [0.28, 2.55, 7.8], t: [2.72, 1.8, 1.2], fov: 40 },
  { p: [-1.0, 3.0, 9.6], t: [-3.2, 2.9, -2.6], fov: 45 },
  { p: [-4.9, 2.55, 10.9], t: [-8.7, 1.72, 3.2], fov: 40 },
  { p: [0.6, 3.4, 7.6], t: [-4.6, 2.0, -8.5], fov: 42 },
  { p: [0.0, 5.3, 20.8], t: [0.0, 2.5, -15.0], fov: 38 },
  { p: [0.0, 5.8, 22.0], t: [0.0, 2.3, -15.0], fov: 38 },
];

export const DIAL_START_DEG = 150;
export const DIAL_SWEEP_DEG = 240;
export const TEMP_MIN = 10;
export const TEMP_MAX = 45;
export const HUM_MIN = 0;
export const HUM_MAX = 100;

export function tempFraction(value: number): number {
  return THREE.MathUtils.clamp(
    (value - TEMP_MIN) / (TEMP_MAX - TEMP_MIN),
    0,
    1,
  );
}

export function humFraction(value: number): number {
  return THREE.MathUtils.clamp(
    (value - HUM_MIN) / (HUM_MAX - HUM_MIN),
    0,
    1,
  );
}

export type ClimateState = {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  skyBottom: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunDir: THREE.Vector3;
  sunIntensity: number;
  sunGlow: number;
  sunOpacity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  waterDeep: THREE.Color;
  cloudCover: number;
  cloudColor: THREE.Color;
  rain: number;
  wind: number;
  mist: number;
  motes: number;
  exposure: number;
};

type ClimateKey = {
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  sunColor: string;
  sunDir: [number, number, number];
  sunIntensity: number;
  sunGlow: number;
  sunOpacity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  waterDeep: string;
  cloudCover: number;
  cloudColor: string;
  rain: number;
  wind: number;
  mist: number;
  motes: number;
  exposure: number;
};

const CLIMATE_KEYS: ClimateKey[] = [
  {
    skyTop: "#3f647c",
    skyHorizon: "#e9a76c",
    skyBottom: "#dfc7ad",
    fogColor: "#d1b9a0",
    fogDensity: 0.0068,
    sunColor: "#ffbb7a",
    sunDir: [0.28, 0.16, -0.95],
    sunIntensity: 2.2,
    sunGlow: 0.7,
    sunOpacity: 0.88,
    hemiSky: "#aecbdb",
    hemiGround: "#647544",
    hemiIntensity: 0.88,
    waterDeep: "#2a4235",
    cloudCover: 0.38,
    cloudColor: "#eec3a0",
    rain: 0,
    wind: 0.1,
    mist: 0.62,
    motes: 0.28,
    exposure: 0.98,
  },
  {
    skyTop: "#31445f",
    skyHorizon: "#dd9860",
    skyBottom: "#b99c84",
    fogColor: "#a58d7c",
    fogDensity: 0.0085,
    sunColor: "#ffb26b",
    sunDir: [-0.35, 0.14, -0.92],
    sunIntensity: 1.65,
    sunGlow: 0.8,
    sunOpacity: 0.85,
    hemiSky: "#7f93aa",
    hemiGround: "#3f4b38",
    hemiIntensity: 0.58,
    waterDeep: "#26352f",
    cloudCover: 0.48,
    cloudColor: "#c98f6a",
    rain: 0,
    wind: 0.16,
    mist: 0.45,
    motes: 0.45,
    exposure: 0.86,
  },
  {
    skyTop: "#36464e",
    skyHorizon: "#7c8c86",
    skyBottom: "#bcc5bd",
    fogColor: "#7c8b84",
    fogDensity: 0.016,
    sunColor: "#dbe4df",
    sunDir: [0.12, 0.62, -0.78],
    sunIntensity: 0.45,
    sunGlow: 0.05,
    sunOpacity: 0.04,
    hemiSky: "#9cadae",
    hemiGround: "#475546",
    hemiIntensity: 0.76,
    waterDeep: "#2a3c34",
    cloudCover: 1.0,
    cloudColor: "#4f5c60",
    rain: 1.0,
    wind: 0.82,
    mist: 0.55,
    motes: 0.0,
    exposure: 0.95,
  },
  {
    skyTop: "#3f7ead",
    skyHorizon: "#f2cf9b",
    skyBottom: "#f1e8d6",
    fogColor: "#e0d4bc",
    fogDensity: 0.006,
    sunColor: "#ffd08f",
    sunDir: [-0.28, 0.3, -0.92],
    sunIntensity: 2.4,
    sunGlow: 0.5,
    sunOpacity: 0.72,
    hemiSky: "#c6ddea",
    hemiGround: "#5b6e44",
    hemiIntensity: 0.86,
    waterDeep: "#31513c",
    cloudCover: 0.5,
    cloudColor: "#e9dfcc",
    rain: 0.0,
    wind: 0.28,
    mist: 0.38,
    motes: 0.35,
    exposure: 0.98,
  },
  {
    skyTop: "#3f73a3",
    skyHorizon: "#f4b877",
    skyBottom: "#f0dfc6",
    fogColor: "#e2c6a0",
    fogDensity: 0.0048,
    sunColor: "#ffcd88",
    sunDir: [-0.22, 0.16, -0.96],
    sunIntensity: 2.5,
    sunGlow: 0.7,
    sunOpacity: 0.88,
    hemiSky: "#cbdfea",
    hemiGround: "#687646",
    hemiIntensity: 0.86,
    waterDeep: "#2d4c3b",
    cloudCover: 0.32,
    cloudColor: "#f5d6ad",
    rain: 0.0,
    wind: 0.18,
    mist: 0.26,
    motes: 0.6,
    exposure: 1.0,
  },
  {
    skyTop: "#3a6f9f",
    skyHorizon: "#f4b16b",
    skyBottom: "#efd9bc",
    fogColor: "#dfc09a",
    fogDensity: 0.0046,
    sunColor: "#ffc77e",
    sunDir: [-0.22, 0.13, -0.96],
    sunIntensity: 2.5,
    sunGlow: 0.85,
    sunOpacity: 0.95,
    hemiSky: "#c7dcea",
    hemiGround: "#667444",
    hemiIntensity: 0.84,
    waterDeep: "#2c4b3a",
    cloudCover: 0.34,
    cloudColor: "#f6d3a8",
    rain: 0.0,
    wind: 0.16,
    mist: 0.24,
    motes: 0.72,
    exposure: 1.0,
  },
  {
    skyTop: "#4679a2",
    skyHorizon: "#f2c58c",
    skyBottom: "#f0e2ca",
    fogColor: "#e3caa5",
    fogDensity: 0.005,
    sunColor: "#ffd08f",
    sunDir: [-0.18, 0.18, -0.97],
    sunIntensity: 2.4,
    sunGlow: 0.6,
    sunOpacity: 0.85,
    hemiSky: "#cee0ea",
    hemiGround: "#687646",
    hemiIntensity: 0.86,
    waterDeep: "#2d4c3b",
    cloudCover: 0.34,
    cloudColor: "#f2d4ae",
    rain: 0.0,
    wind: 0.16,
    mist: 0.26,
    motes: 0.5,
    exposure: 0.99,
  },
];

function toState(key: ClimateKey): ClimateState {
  return {
    skyTop: new THREE.Color(key.skyTop),
    skyHorizon: new THREE.Color(key.skyHorizon),
    skyBottom: new THREE.Color(key.skyBottom),
    fogColor: new THREE.Color(key.fogColor),
    fogDensity: key.fogDensity,
    sunColor: new THREE.Color(key.sunColor),
    sunDir: new THREE.Vector3(...key.sunDir).normalize(),
    sunIntensity: key.sunIntensity,
    sunGlow: key.sunGlow,
    sunOpacity: key.sunOpacity,
    hemiSky: new THREE.Color(key.hemiSky),
    hemiGround: new THREE.Color(key.hemiGround),
    hemiIntensity: key.hemiIntensity,
    waterDeep: new THREE.Color(key.waterDeep),
    cloudCover: key.cloudCover,
    cloudColor: new THREE.Color(key.cloudColor),
    rain: key.rain,
    wind: key.wind,
    mist: key.mist,
    motes: key.motes,
    exposure: key.exposure,
  };
}

const KEY_STATES = CLIMATE_KEYS.map(toState);

export function createClimateState(): ClimateState {
  return toState(CLIMATE_KEYS[0]);
}

function lerpNumber(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function sampleClimate(progress: number, out: ClimateState): void {
  const max = KEY_STATES.length - 1;
  const clamped = THREE.MathUtils.clamp(progress, 0, max);
  const index = Math.min(Math.floor(clamped), max - 1);
  const raw = clamped - index;
  const t = raw * raw * (3 - 2 * raw);
  const a = KEY_STATES[index];
  const b = KEY_STATES[index + 1];

  out.skyTop.copy(a.skyTop).lerp(b.skyTop, t);
  out.skyHorizon.copy(a.skyHorizon).lerp(b.skyHorizon, t);
  out.skyBottom.copy(a.skyBottom).lerp(b.skyBottom, t);
  out.fogColor.copy(a.fogColor).lerp(b.fogColor, t);
  out.fogDensity = lerpNumber(a.fogDensity, b.fogDensity, t);
  out.sunColor.copy(a.sunColor).lerp(b.sunColor, t);
  out.sunDir.copy(a.sunDir).lerp(b.sunDir, t).normalize();
  out.sunIntensity = lerpNumber(a.sunIntensity, b.sunIntensity, t);
  out.sunGlow = lerpNumber(a.sunGlow, b.sunGlow, t);
  out.sunOpacity = lerpNumber(a.sunOpacity, b.sunOpacity, t);
  out.hemiSky.copy(a.hemiSky).lerp(b.hemiSky, t);
  out.hemiGround.copy(a.hemiGround).lerp(b.hemiGround, t);
  out.hemiIntensity = lerpNumber(a.hemiIntensity, b.hemiIntensity, t);
  out.waterDeep.copy(a.waterDeep).lerp(b.waterDeep, t);
  out.cloudCover = lerpNumber(a.cloudCover, b.cloudCover, t);
  out.cloudColor.copy(a.cloudColor).lerp(b.cloudColor, t);
  out.rain = lerpNumber(a.rain, b.rain, t);
  out.wind = lerpNumber(a.wind, b.wind, t);
  out.mist = lerpNumber(a.mist, b.mist, t);
  out.motes = lerpNumber(a.motes, b.motes, t);
  out.exposure = lerpNumber(a.exposure, b.exposure, t);
}
