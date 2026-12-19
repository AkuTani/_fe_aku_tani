import type { WeatherSlot } from "@/lib/api";

export const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export type WeatherMetricKey = "temp" | "wind" | "humidity" | "cloud";

export type WeatherMetric = {
  key: WeatherMetricKey;
  label: string;
  unit: string;
  kind: "bar" | "line";
  color: string;
  min?: number;
  max?: number;
  value: (slot: WeatherSlot) => number | null;
  format: (value: number | null) => string;
};

function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export const WEATHER_METRICS: WeatherMetric[] = [
  {
    key: "temp",
    label: "Suhu",
    unit: "°C",
    kind: "line",
    color: "#C97A4E",
    value: (slot) => slot.temp,
    format: (value) =>
      value === null ? "—" : `${formatNumber(value, 1)}°C`,
  },
  {
    key: "wind",
    label: "Angin",
    unit: "km/j",
    kind: "line",
    color: "#4A8FB0",
    min: 0,
    value: (slot) => slot.wind,
    format: (value) =>
      value === null ? "—" : `${formatNumber(value, 1)} km/j`,
  },
  {
    key: "humidity",
    label: "Kelembapan",
    unit: "%",
    kind: "line",
    color: "#3F7D26",
    min: 0,
    max: 100,
    value: (slot) => slot.humidity,
    format: (value) => (value === null ? "—" : `${formatNumber(value)}%`),
  },
  {
    key: "cloud",
    label: "Awan",
    unit: "%",
    kind: "bar",
    color: "#7C9C3C",
    min: 0,
    max: 100,
    value: (slot) => slot.cloudCover,
    format: (value) => (value === null ? "—" : `${formatNumber(value)}%`),
  },
];

export function slotTimeLabel(slot: WeatherSlot): string {
  const time = slot.localDatetime.slice(11, 16);
  return time || "—";
}

export function parseSuitableMonths(value: string | null): number[] {
  if (!value) return [];

  return [
    ...new Set(
      value
        .split(",")
        .map((part) => Number(part.trim()))
        .filter(
          (month) => Number.isInteger(month) && month >= 1 && month <= 12,
        ),
    ),
  ].sort((left, right) => left - right);
}

export function formatSlotRange(
  slots: WeatherSlot[],
  index: number,
): string {
  const start = slotTimeLabel(slots[index]);
  const next = slots[index + 1];
  if (!next) return start;
  return `${start}–${slotTimeLabel(next)}`;
}

export function summarizeWeather(slots: WeatherSlot[]): string[] {
  if (slots.length === 0) return [];

  const insights: string[] = [];

  const winds = slots.map((slot) => slot.wind);
  if (winds.length > 0) {
    const peakWind = slots.reduce((best, slot) =>
      slot.wind > best.wind ? slot : best,
    );
    insights.push(
      `Angin maksimum ${formatNumber(peakWind.wind)} km/j sekitar pukul ${slotTimeLabel(peakWind)}`,
    );
  }

  const temps = slots.map((slot) => slot.temp);
  if (temps.length > 0) {
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    insights.push(
      `Suhu berkisar ${formatNumber(min)}–${formatNumber(max)}°C`,
    );
  }

  const clouds = slots
    .map((slot) => slot.cloudCover)
    .filter((value): value is number => value !== null);
  if (clouds.length > 0) {
    insights.push(
      `Tutupan awan ${formatNumber(Math.min(...clouds))}–${formatNumber(Math.max(...clouds))}%`,
    );
  }

  return insights;
}

export type ActivityStatus = "recommended" | "defer";

export type ActivityWindow = {
  key: "water" | "fertilize" | "spray";
  label: string;
  time: string;
  status: ActivityStatus;
  note: string;
};

export function buildActivityWindows(
  slots: WeatherSlot[],
): ActivityWindow[] {
  if (slots.length === 0) return [];

  const hasRainData = slots.some((slot) => slot.precipitation !== null);

  const pick = (
    predicate: (slot: WeatherSlot) => boolean,
  ): { slot: WeatherSlot; index: number } | null => {
    for (let index = 0; index < slots.length; index += 1) {
      if (predicate(slots[index])) return { slot: slots[index], index };
    }
    return null;
  };

  const water = pick(
    (slot) =>
      (!hasRainData || (slot.precipitation ?? 0) <= 1) &&
      slot.temp <= 31 &&
      slot.wind <= 20,
  );
  const fertilize = pick(
    (slot) =>
      (!hasRainData || (slot.precipitation ?? 0) <= 1) &&
      slot.wind <= 15 &&
      slot.temp <= 32,
  );
  const spray = pick(
    (slot) =>
      (!hasRainData || (slot.precipitation ?? 0) <= 0.5) &&
      slot.wind <= 12 &&
      slot.temp <= 31,
  );

  return [
    {
      key: "water",
      label: "Penyiraman",
      time: water ? formatSlotRange(slots, water.index) : "Tunda",
      status: water ? "recommended" : "defer",
      note: water
        ? hasRainData
          ? "Curah hujan rendah dan suhu tidak terlalu tinggi."
          : "Suhu dan angin mendukung; data curah hujan belum tersedia."
        : "Hujan atau suhu tinggi diprakirakan; cek kelembapan tanah dulu.",
    },
    {
      key: "fertilize",
      label: "Pemupukan",
      time: fertilize ? formatSlotRange(slots, fertilize.index) : "Tunda",
      status: fertilize ? "recommended" : "defer",
      note: fertilize
        ? hasRainData
          ? "Angin dan hujan relatif aman untuk aplikasi pupuk."
          : "Angin dan suhu mendukung; data curah hujan belum tersedia."
        : "Hujan atau angin kencang berisiko menghanyutkan pupuk.",
    },
    {
      key: "spray",
      label: "Penyemprotan",
      time: spray ? formatSlotRange(slots, spray.index) : "Tunda",
      status: spray ? "recommended" : "defer",
      note: spray
        ? hasRainData
          ? "Angin tenang dan hujan rendah membuat semprotan lebih merata."
          : "Angin dan suhu mendukung; data curah hujan belum tersedia."
        : "Angin, hujan, atau suhu panas berisiko mengurangi efektivitas.",
    },
  ];
}
