import type { Plant } from "@/lib/api";
import { demoPlants, type DemoPlant } from "@/lib/plants";
import {
  RAIN_LABEL,
  type PlantProfile,
  type RainTolerance,
  type SuitabilityCheck,
  type SuitabilityVerdict,
} from "@/lib/suitability";

export type KatalogTanaman = {
  id: number | null;
  slug: string;
  name: string;
  scientificName: string | null;
  description: string;
  image: string;
  temp: string;
  humidity: string;
  rain: string;
  wind: string;
  water: string;
  light: string;
  months: string;
  soil: string;
  aliases: string[];
  source: "AI" | "CURATED";
  verified: boolean;
  score: number | null;
  verdict: SuitabilityVerdict;
  checks: SuitabilityCheck[];
  profile: PlantProfile;
};

export type KatalogEntry = Omit<
  KatalogTanaman,
  "score" | "verdict" | "checks"
>;

export function entryFromApi(plant: Plant): KatalogEntry {
  const rainTolerance = toRainTolerance(plant.rain_tolerance);

  return {
    id: plant.id,
    slug: plantSlug(plant.canonical_name),
    name: capitalize(plant.canonical_name),
    scientificName: plant.scientific_name,
    description:
      plant.description?.trim() || "Deskripsi tanaman belum tersedia.",
    image: plant.photo_url ?? "",
    temp: rangePlant(plant.temp_min_c, plant.temp_max_c, "°C"),
    humidity: rangePlant(
      plant.humidity_min_pct,
      plant.humidity_max_pct,
      "%",
    ),
    rain: rainTolerance ? RAIN_LABEL[rainTolerance] : "—",
    wind: formatWind(plant.wind_max_kmh),
    water: waterLabel(plant.water_need),
    light: lightLabel(plant.light_need),
    months: formatMonths(plant.suitable_months),
    soil: plant.soil_notes?.trim() || "—",
    aliases: [
      plant.canonical_name,
      ...(plant.aliases?.map((alias) => alias.alias) ?? []),
    ],
    source: plant.source,
    verified: plant.verified,
    profile: {
      temp_min_c: plant.temp_min_c,
      temp_max_c: plant.temp_max_c,
      humidity_min_pct: plant.humidity_min_pct,
      humidity_max_pct: plant.humidity_max_pct,
      wind_max_kmh: plant.wind_max_kmh,
      rain_tolerance: rainTolerance,
      suitable_months: plant.suitable_months,
    },
  };
}

function entryFromDemo(plant: DemoPlant): KatalogEntry {
  return {
    id: null,
    slug: plant.slug,
    name: plant.name,
    scientificName: plant.scientificName,
    description: plant.description,
    image: "",
    temp: `${plant.tempMin}–${plant.tempMax}°C`,
    humidity: `${plant.humidityMin}–${plant.humidityMax}%`,
    rain: "—",
    wind: "—",
    water: plant.water,
    light: plant.light,
    months: "—",
    soil: plant.soil,
    aliases: [plant.name, plant.scientificName, ...plant.aliases],
    source: "CURATED",
    verified: false,
    profile: {
      temp_min_c: plant.tempMin,
      temp_max_c: plant.tempMax,
      humidity_min_pct: plant.humidityMin,
      humidity_max_pct: plant.humidityMax,
      wind_max_kmh: null,
      rain_tolerance: null,
      suitable_months: null,
    },
  };
}

export function buildCatalog(apiPlants: Plant[]): KatalogEntry[] {
  return apiPlants
    .map(entryFromApi)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export function demoCatalog(): KatalogEntry[] {
  return demoPlants
    .map(entryFromDemo)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export function filterKatalog(
  plants: KatalogTanaman[],
  query: string,
): KatalogTanaman[] {
  const keyword = normalize(query);
  if (!keyword) return plants;

  return plants.filter((plant) => {
    const haystack = [
      plant.name,
      plant.scientificName ?? "",
      plant.description,
      ...plant.aliases,
    ]
      .map(normalize)
      .join(" ");

    return haystack.includes(keyword);
  });
}

function rangePlant(
  min: number | null,
  max: number | null,
  unit: string,
): string {
  if (min == null && max == null) return "—";

  const low = min == null ? null : Math.round(min);
  const high = max == null ? null : Math.round(max);

  if (low == null) return `${high}${unit}`;
  if (high == null) return `${low}${unit}`;
  return low === high ? `${low}${unit}` : `${low}–${high}${unit}`;
}

const MONTH_SHORT = [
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

const WATER_LABEL: Record<string, string> = {
  LOW: "Rendah",
  MEDIUM: "Sedang",
  HIGH: "Tinggi",
};

const LIGHT_LABEL: Record<string, string> = {
  FULL_SUN: "Matahari penuh",
  PARTIAL_SHADE: "Cahaya parsial",
  SHADE: "Naungan",
};

export function formatWind(value: number | null): string {
  if (value == null) return "—";
  return `≤ ${Math.round(value)} km/jam`;
}

export function formatMonths(value: string | null): string {
  if (!value) return "—";

  const months = [
    ...new Set(
      value
        .split(",")
        .map((part) => Number(part.trim()))
        .filter(
          (month) => Number.isInteger(month) && month >= 1 && month <= 12,
        ),
    ),
  ].sort((a, b) => a - b);

  if (months.length === 0) return "—";
  if (months.length === 12) return "Jan–Des";

  const runs: string[] = [];
  let start = months[0];
  let previous = months[0];

  for (let index = 1; index <= months.length; index += 1) {
    const current = months[index];

    if (current !== undefined && current === previous + 1) {
      previous = current;
      continue;
    }

    runs.push(
      start === previous
        ? MONTH_SHORT[start - 1]
        : `${MONTH_SHORT[start - 1]}–${MONTH_SHORT[previous - 1]}`,
    );

    if (current !== undefined) {
      start = current;
      previous = current;
    }
  }

  return runs.join(", ");
}

function waterLabel(value: string | null): string {
  return value ? (WATER_LABEL[value] ?? "—") : "—";
}

function lightLabel(value: string | null): string {
  return value ? (LIGHT_LABEL[value] ?? "—") : "—";
}

function toRainTolerance(value: string | null): RainTolerance | null {
  if (
    value === "NONE" ||
    value === "LIGHT" ||
    value === "MODERATE" ||
    value === "HEAVY"
  ) {
    return value;
  }
  return null;
}

function capitalize(value: string): string {
  const text = value.trim();
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function plantSlug(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}
