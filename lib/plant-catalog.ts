import type { PlantSourceRefs } from "@/lib/api";

export type CatalogPlant = {
  id: number;
  canonical_name: string;
  scientific_name?: string | null;
  description?: string | null;
  temp_min_c?: number | null;
  temp_max_c?: number | null;
  humidity_min_pct?: number | null;
  humidity_max_pct?: number | null;
  water_need?: "LOW" | "MEDIUM" | "HIGH" | null;
  light_need?: "FULL_SUN" | "PARTIAL_SHADE" | "SHADE" | null;
  source?: "AI" | "CURATED" | "GROUNDED";
  source_refs?: PlantSourceRefs | null;
  verified?: boolean;
  [key: string]: unknown;
};

export type MarketingPlant = {
  id: number;
  name: string;
  scientificName: string | null;
  description: string;
  temperature: string | null;
  humidity: string | null;
  water: string | null;
  light: string | null;
  rainfall: string | null;
  source: "AI" | "CURATED" | "GROUNDED";
  verified: boolean;
};

const BASE_URL = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  ""
).replace(/\/+$/, "");

const WATER_LABEL: Record<"LOW" | "MEDIUM" | "HIGH", string> = {
  LOW: "Rendah",
  MEDIUM: "Sedang",
  HIGH: "Tinggi",
};

const LIGHT_LABEL: Record<"FULL_SUN" | "PARTIAL_SHADE" | "SHADE", string> = {
  FULL_SUN: "Matahari penuh",
  PARTIAL_SHADE: "Cahaya parsial",
  SHADE: "Naungan",
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value));
}

function formatRange(
  min: number | null | undefined,
  max: number | null | undefined,
  unit: string,
): string | null {
  if (min == null || max == null) {
    return null;
  }

  return `${formatNumber(min)}–${formatNumber(max)}${unit}`;
}

function sourceRange(
  refs: PlantSourceRefs | null | undefined,
  minKey: string,
  maxKey: string,
  unit: string,
): string | null {
  const min = sourceNumber(refs, minKey);
  const max = sourceNumber(refs, maxKey);

  if (min == null && max == null) return null;
  if (min == null) return `${max}${unit}`;
  if (max == null) return `${min}${unit}`;
  return min === max ? `${min}${unit}` : `${min}–${max}${unit}`;
}

function sourceNumber(
  refs: PlantSourceRefs | null | undefined,
  key: string,
): number | undefined {
  const value = refs?.values?.[key]?.value;
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function summarize(text: string | null | undefined, max = 150): string {
  if (!text) {
    return "Profil agronomis tersedia.";
  }

  const normalized = text.trim().replace(/\s+/g, " ");

  if (normalized.length <= max) {
    return normalized;
  }

  const cut = normalized.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 80 ? space : max).trimEnd()}…`;
}

export async function getPlantCatalog(): Promise<CatalogPlant[]> {
  if (!BASE_URL) {
    return [];
  }

  try {
    const response = await fetch(`${BASE_URL}/api/plants`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return [];
    }

    const payload = (await response.json()) as CatalogPlant[];
    return Array.isArray(payload) ? payload : [];
  } catch {
    return [];
  }
}

export async function getMarketingPlants(): Promise<MarketingPlant[]> {
  const catalog = await getPlantCatalog();

  return catalog.map((plant) => ({
    id: plant.id,
    name: capitalize(plant.canonical_name),
    scientificName: plant.scientific_name?.trim() || null,
    description: summarize(plant.description),
    temperature: formatRange(plant.temp_min_c, plant.temp_max_c, "°C"),
    humidity: formatRange(plant.humidity_min_pct, plant.humidity_max_pct, "%"),
    water: plant.water_need ? WATER_LABEL[plant.water_need] : null,
    light: plant.light_need ? LIGHT_LABEL[plant.light_need] : null,
    rainfall: sourceRange(
      plant.source_refs,
      "rain_min_mm",
      "rain_max_mm",
      " mm/tahun",
    ),
    source: plant.source ?? "AI",
    verified: Boolean(plant.verified),
  }));
}
