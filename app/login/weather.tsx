import { cacheLife } from "next/cache";

const ADM4_TANGERANG = "36.03.23.1001"; // Cisauk, Kab. Tangerang
const BMKG_URL = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${ADM4_TANGERANG}`;

type BmkgForecast = {
  utc_datetime: string;
  local_datetime: string;
  t: number;
  hu: number;
  ws: number;
  weather_desc: string;
};

type BmkgLocation = {
  provinsi?: string;
  kotkab?: string;
  kecamatan?: string;
  desa?: string;
  lat?: number;
  lon?: number;
};

type BmkgResponse = {
  lokasi?: BmkgLocation;
  data?: Array<{ cuaca?: BmkgForecast[][] }>;
};

export type WeatherSnapshot = {
  location: string;
  coordinates: string;
  temperature: string;
  humidity: string;
  condition: string;
  updatedAt: string | null;
};

const FALLBACK: WeatherSnapshot = {
  location: "Tangerang, Banten",
  coordinates: "6.3326° S, 106.6255° E",
  temperature: "—",
  humidity: "—",
  condition: "Data BMKG belum tersedia",
  updatedAt: null,
};

function formatCoordinate(
  value: number | undefined,
  positive: string,
  negative: string,
): string | null {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return null;
  }

  return `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}`;
}

function buildLocation(location: BmkgLocation): string {
  const { kecamatan, kotkab, provinsi } = location;

  if (kecamatan && kotkab) {
    return `${kecamatan}, ${kotkab}`;
  }

  if (kotkab && provinsi) {
    return `${kotkab}, ${provinsi}`;
  }

  return kotkab ?? provinsi ?? FALLBACK.location;
}

function toEpoch(utcDateTime: string): number {
  return Date.parse(`${utcDateTime.replace(" ", "T")}Z`);
}

function pickClosestForecast(entries: BmkgForecast[]): BmkgForecast {
  const now = Date.now();

  return entries.reduce((best, entry) => {
    const diff = Math.abs(toEpoch(entry.utc_datetime) - now);
    const bestDiff = Math.abs(toEpoch(best.utc_datetime) - now);
    return diff < bestDiff ? entry : best;
  });
}

function formatLocalTime(localDateTime: string): string | null {
  const time = localDateTime.split(" ")[1];
  return time ? time.slice(0, 5) : null;
}

export async function getWeather(): Promise<WeatherSnapshot> {
  "use cache";

  cacheLife({
    stale: 1800,
    revalidate: 1800,
    expire: 3600,
  });

  try {
    const response = await fetch(BMKG_URL, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return FALLBACK;
    }

    const payload = (await response.json()) as BmkgResponse;
    const location = payload.lokasi ?? {};
    const entries = (payload.data ?? []).flatMap((day) =>
      (day.cuaca ?? []).flat(),
    );

    if (entries.length === 0) {
      return FALLBACK;
    }

    const current = pickClosestForecast(entries);
    const lat = formatCoordinate(location.lat, "N", "S");
    const lon = formatCoordinate(location.lon, "E", "W");

    return {
      location: buildLocation(location),
      coordinates:
        [lat, lon].filter(Boolean).join(", ") || FALLBACK.coordinates,
      temperature: `${Math.round(current.t)}°C`,
      humidity: `${Math.round(current.hu)}% RH`,
      condition: current.weather_desc,
      updatedAt: formatLocalTime(current.local_datetime),
    };
  } catch {
    return FALLBACK;
  }
}
