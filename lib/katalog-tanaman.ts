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
  /** Hanya diisi dari `photo_url` API; kosong berarti placeholder. */
  image: string;
  temp: string;
  humidity: string;
  rain: string;
  aliases: string[];
  verified: boolean;
  score: number | null;
  verdict: SuitabilityVerdict;
  checks: SuitabilityCheck[];
  profile: PlantProfile;
};

/** Data dasar sebelum skor kecocokan dihitung dari cuaca. */
export type KatalogEntry = Omit<
  KatalogTanaman,
  "score" | "verdict" | "checks"
>;

export function entryFromApi(plant: Plant): KatalogEntry {
  const rainTolerance = toRainTolerance(plant.rain_tolerance);

  return {
    id: plant.id,
    slug: slugify(plant.canonical_name),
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
    aliases: [
      plant.canonical_name,
      ...(plant.aliases?.map((alias) => alias.alias) ?? []),
    ],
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
    // Foto hanya boleh berasal dari API; tanaman cadangan memakai placeholder.
    image: "",
    temp: `${plant.tempMin}–${plant.tempMax}°C`,
    humidity: `${plant.humidityMin}–${plant.humidityMax}%`,
    rain: "—",
    aliases: [plant.name, plant.scientificName, ...plant.aliases],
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

/**
 * Katalog sepenuhnya mengikuti server: hanya tanaman yang punya foto dan
 * profil di database yang tampil. Tanaman baru otomatis muncul setelah
 * di-resolve lewat `/api/plants/resolve`.
 */
export function buildCatalog(apiPlants: Plant[]): KatalogEntry[] {
  return apiPlants
    .map(entryFromApi)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

/**
 * Tanaman contoh hanya dipakai saat server tidak bisa dihubungi sama sekali,
 * supaya halaman tidak kosong. Selalu ditandai banner "data contoh".
 */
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

  // Data AI kadang menyimpan float32 (mis. 15.600000381469727); bulatkan
  // supaya kartu tetap rapi.
  const low = min == null ? null : Math.round(min);
  const high = max == null ? null : Math.round(max);

  if (low == null) return `${high}${unit}`;
  if (high == null) return `${low}${unit}`;
  return low === high ? `${low}${unit}` : `${low}–${high}${unit}`;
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

function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}
