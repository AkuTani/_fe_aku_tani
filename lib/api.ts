import {
  DEFAULT_RETRY_AFTER_SECONDS,
  formatRateLimitMessage,
  parseRetryAfter,
} from "@/lib/rate-limit";
import {
  rainFromWeather,
  type RainTolerance,
  type SuitabilitySlot,
} from "@/lib/suitability";

const BASE_URL = "/api/proxy";

export type WaterNeed = "LOW" | "MEDIUM" | "HIGH";
export type LightNeed = "FULL_SUN" | "PARTIAL_SHADE" | "SHADE";
export type PlantSource = "AI" | "CURATED" | "GROUNDED";

export type PlantSourceValue<T = unknown> = {
  value: T;
  source: string;
  field: string;
  url: string;
  derivation?: string;
  verified?: boolean;
  confidence?: string;
  model?: string;
  prompt_version?: string;
};

export type PlantSourceCitation = {
  source: string;
  title: string;
  url: string;
  retrieved_from?: string;
  retrieved_at: string;
};

export type PlantSourceRefs = {
  grounding?: "FULL" | "TAXONOMY_ONLY" | string;
  scientific_name?: string;
  values?: Record<string, PlantSourceValue>;
  citations?: PlantSourceCitation[];
};

export const UNAUTHORIZED_EVENT = "akutani:unauthorized";

export type User = {
  id: number;
  username: string;
  email: string;
  province_id: string;
  regency_id: string;
  district_id: string;
  village_id: string;
  adm4: string;
  address: string | null;
  created_at: string;
  updated_at: string;
};

export type Plant = {
  id: number;
  canonical_name: string;
  scientific_name: string | null;
  description: string | null;
  photo_url: string | null;
  temp_min_c: number | null;
  temp_max_c: number | null;
  humidity_min_pct: number | null;
  humidity_max_pct: number | null;
  wind_max_kmh: number | null;
  rain_tolerance: RainTolerance | null;
  water_need: WaterNeed | null;
  light_need: LightNeed | null;
  suitable_months: string | null;
  soil_notes: string | null;
  source: PlantSource;
  source_refs?: PlantSourceRefs | null;
  verified: boolean;
  aliases?: Array<{ id: number; alias: string }>;
};

export type WeatherNow = {
  temp: number;
  humidity: number;
  wind: number;
  rain: number | null;
  pressure: number | null;
  cloudCover: number | null;
  description: string;
  location: string;
};

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type ChatReply = {
  answer: string;
  suggestions?: string[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isRateLimitError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 429;
}

export function retryAfterSeconds(
  error: unknown,
  fallback = DEFAULT_RETRY_AFTER_SECONDS,
): number {
  if (
    error instanceof ApiError &&
    typeof error.retryAfterSeconds === "number"
  ) {
    return Math.max(1, error.retryAfterSeconds);
  }

  return fallback;
}

function extractMessage(body: unknown): string {
  if (body && typeof body === "object") {
    if ("message" in body) {
      const message = (body as { message: unknown }).message;
      if (Array.isArray(message)) return message.join(", ");
      if (typeof message === "string") return message;
    }
    if ("error" in body) {
      const error = (body as { error: unknown }).error;
      if (typeof error === "string") return error;
    }
  }
  return "Terjadi kesalahan. Coba lagi.";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;

  if (init.body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    if (response.status === 429) {
      const retryAfter =
        parseRetryAfter(response.headers.get("retry-after")) ??
        DEFAULT_RETRY_AFTER_SECONDS;

      throw new ApiError(
        formatRateLimitMessage(retryAfter),
        429,
        retryAfter,
      );
    }

    const body = await response.json().catch(() => null);
    throw new ApiError(extractMessage(body), response.status);
  }

  return (await response.json()) as T;
}

export function getProfile() {
  return request<User>("/users/profile");
}

export function sendChat(message: string, history: ChatTurn[] = []) {
  return request<ChatReply>("/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      history: history.slice(-10),
    }),
  });
}

export type UpdateProfileInput = {
  username?: string;
  email?: string;
  province_id?: string;
  regency_id?: string;
  district_id?: string;
  village_id?: string;
  adm4?: string;
  address?: string;
};

export type UpdateProfileResult = {
  user: User;
  message: string;
};

export function updateProfile(input: UpdateProfileInput) {
  return request<UpdateProfileResult>("/users/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export type UpdatePasswordInput = {
  current_password: string;
  new_password: string;
};

export function updatePassword(input: UpdatePasswordInput) {
  return request<{ message: string }>("/users/password", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function getPlants() {
  return request<Plant[]>("/plants");
}

export type SuitabilityCheckGroup = "weather" | "season";
export type SuitabilityCheckField =
  | "temperature"
  | "humidity"
  | "wind"
  | "rain"
  | "light"
  | "month";
export type SuitabilityCheckStatus = "pass" | "warn" | "fail" | "skipped";

export type PlantSuitabilityCheck = {
  group: SuitabilityCheckGroup;
  field: SuitabilityCheckField;
  status: SuitabilityCheckStatus;
  reason: string;
};

export type SuitabilityLocation = {
  adm4: string;
  desa?: string;
  kecamatan?: string;
  kotkab?: string;
  timezone?: string;
};

export type SuitabilityWindow = {
  from: string | null;
  to: string | null;
  slots: number;
};

export type PlantSuitability = {
  suitable: boolean;
  confidence: "low" | "normal";
  warnings: string[];
  plant: {
    id: number;
    canonical_name: string;
    scientific_name: string | null;
    source: PlantSource;
    light_need: LightNeed | null;
    suitable_months: string | null;
    grounding: string | null;
    verified: boolean;
    photo_url: string | null;
  };
  location: SuitabilityLocation;
  window: SuitabilityWindow;
  checks: PlantSuitabilityCheck[];
};

export type ForecastDayStatus = "suitable" | "not_suitable" | "unknown";

export type ForecastDay = {
  date: string;
  status: ForecastDayStatus;
  suitable: boolean | null;
  confidence: "unknown" | "low" | "normal";
  warnings: string[];
  window: SuitabilityWindow;
  checks: PlantSuitabilityCheck[];
};

export type PlantForecast = {
  plant: {
    id: number;
    canonical_name: string;
    scientific_name: string | null;
    source: PlantSource;
    light_need: LightNeed | null;
    suitable_months: string | null;
    grounding: string | null;
    verified: boolean;
    photo_url: string | null;
  };
  location: SuitabilityLocation;
  summary: {
    days: number;
    suitableDays: number;
    notSuitableDays: number;
    unknownDays: number;
    partialDays: number;
    marginalDays: number;
    allSuitable: boolean;
  };
  days: ForecastDay[];
};

export function getPlantSuitability(id: number) {
  return request<PlantSuitability>(`/plants/${id}/suitability`);
}

export function getPlantForecast(id: number, days = 3) {
  return request<PlantForecast>(
    `/plants/${id}/suitability/forecast?days=${days}`,
  );
}

export function resolvePlant(name: string, aliases: string[] = []) {
  return request<Plant>("/plants/resolve", {
    method: "POST",
    body: JSON.stringify({ name, aliases }),
  });
}

type BmkgEntry = {
  local_datetime: string;
  t: number;
  hu: number;
  ws: number;
  tp?: number | null;
  tcc?: number | null;
  pressure?: number | null;
  p?: number | null;
  weather_desc: string;
};

type BmkgResponse = {
  lokasi?: {
    provinsi?: string;
    kotkab?: string;
    kecamatan?: string;
    desa?: string;
    timezone?: string;
  };
  data?: Array<{ cuaca?: BmkgEntry[][] }>;
};

export async function getWeatherNow(adm4: string): Promise<WeatherNow> {
  const body = await request<BmkgResponse>(
    `/bmkg/weather?adm4=${encodeURIComponent(adm4)}`,
  );

  const entries = (body.data ?? []).flatMap((day) => (day.cuaca ?? []).flat());
  const now = Date.now();

  const closest = entries.reduce<BmkgEntry | null>((best, entry) => {
    if (!best) return entry;
    const diff = Math.abs(new Date(entry.local_datetime).getTime() - now);
    const bestDiff = Math.abs(new Date(best.local_datetime).getTime() - now);
    return diff < bestDiff ? entry : best;
  }, null);

  if (!closest) throw new ApiError("Data cuaca tidak tersedia.", 404);

  const location = body.lokasi ?? {};

  return {
    temp: closest.t,
    humidity: closest.hu,
    wind: closest.ws,
    rain: typeof closest.tp === "number" ? closest.tp : null,
    pressure:
      typeof closest.pressure === "number"
        ? closest.pressure
        : typeof closest.p === "number"
          ? closest.p
          : null,
    cloudCover: typeof closest.tcc === "number" ? closest.tcc : null,
    description: closest.weather_desc,
    location: [location.desa, location.kecamatan, location.kotkab]
      .filter(Boolean)
      .join(", "),
  };
}

export type WeatherSlot = SuitabilitySlot & {
  time: number;
  localDatetime: string;
  precipitation: number | null;
  pressure: number | null;
  cloudCover: number | null;
};

export type WeatherWindow = {
  /** Slot 24 jam ke depan. Bila BMKG sudah tidak punya slot berjalan, dipakai slot terdekat. */
  slots: WeatherSlot[];
  current: WeatherNow;
  localMonth: number;
  stale: boolean;
};

/**
 * Ambil satu respons BMKG lalu pakai untuk chip cuaca sekaligus perhitungan
 * skor semua tanaman, supaya katalog hanya memanggil cuaca satu kali.
 */
export async function getWeatherWindow(adm4: string): Promise<WeatherWindow> {
  const body = await request<BmkgResponse>(
    `/bmkg/weather?adm4=${encodeURIComponent(adm4)}`,
  );

  const offset = offsetFor(body.lokasi?.timezone);
  const now = Date.now();
  const parsed = (body.data ?? [])
    .flatMap((day) => (day.cuaca ?? []).flat())
    .map((entry) => toWeatherSlot(entry, offset))
    .filter((slot): slot is WeatherSlot => slot !== null)
    .sort((a, b) => a.time - b.time);

  if (parsed.length === 0) {
    throw new ApiError("Data cuaca tidak tersedia.", 404);
  }

  const current = parsed.reduce((best, slot) =>
    Math.abs(slot.time - now) < Math.abs(best.time - now) ? slot : best,
  );

  const horizon = now + 24 * 60 * 60 * 1000;
  let slots = parsed
    .filter((slot) => slot.time >= now && slot.time < horizon)
    .slice(0, 8);
  const stale = slots.length === 0;
  if (stale) slots = [current];

  const location = body.lokasi ?? {};

  return {
    slots,
    stale,
    localMonth: Number(slots[0].localDatetime.slice(5, 7)),
    current: {
      temp: current.temp,
      humidity: current.humidity,
      wind: current.wind,
      rain: current.precipitation,
      pressure: current.pressure,
      cloudCover: current.cloudCover,
      description: current.description,
      location: [location.desa, location.kecamatan, location.kotkab]
        .filter(Boolean)
        .join(", "),
    },
  };
}

function toWeatherSlot(entry: BmkgEntry, offset: string): WeatherSlot | null {
  if (!entry.local_datetime) return null;

  const time = new Date(
    `${entry.local_datetime.replace(" ", "T")}${offset}`,
  ).getTime();
  if (Number.isNaN(time)) return null;

  const description = entry.weather_desc ?? "Tidak diketahui";
  const precipitation = typeof entry.tp === "number" ? entry.tp : null;

  return {
    time,
    localDatetime: entry.local_datetime,
    temp: entry.t,
    humidity: entry.hu,
    wind: entry.ws,
    rain: rainFromWeather(description, precipitation),
    description,
    precipitation,
    pressure:
      typeof entry.pressure === "number"
        ? entry.pressure
        : typeof entry.p === "number"
          ? entry.p
          : null,
    cloudCover: typeof entry.tcc === "number" ? entry.tcc : null,
  };
}

function offsetFor(timezone?: string): string {
  if (
    timezone?.includes("Jayapura") ||
    timezone === "+0900" ||
    timezone === "+09:00"
  ) {
    return "+09:00";
  }
  if (
    timezone?.includes("Makassar") ||
    timezone === "+0800" ||
    timezone === "+08:00"
  ) {
    return "+08:00";
  }
  return "+07:00";
}

export type PestSourceRef = {
  title: string;
  url: string;
};
export type Pest = {
  id: number;
  class_key: string;
  name_id: string;
  scientific_name: string | null;
  category: string | null;
  is_pest: boolean;
  symptoms: string;
  affected_plants: string;
  organic_solution: string;
  chemical_solution: string;
  prevention: string;
  sources: PestSourceRef[] | null;
  verified: boolean;
};
export type PestDetection = {
  id: number;
  pest_id: number | null;
  class_key: string;
  class_id: number | null;
  class_known: boolean;
  confidence: number;
  bbox: { x1: number; y1: number; x2: number; y2: number };
  pest: Pest | null;
};
export type PestRiskLevel =
  | "tidak_ada_hama"
  | "rendah"
  | "sedang"
  | "tinggi";
export type PestAdviceFallbackReason =
  | "below_threshold"
  | "no_pest"
  | "llm_error"
  | "invalid_output";
export type PestAdviceRecommendation = {
  class_key: string;
  name_id: string;
  reason: string;
  organic_solution: string;
  chemical_solution: string;
  prevention: string;
  sources: PestSourceRef[];
};
export type PestAdvice = {
  source: "llm" | "fallback";
  provider: "gemini" | "claude" | "deterministic" | string;
  model_id: string | null;
  prompt_version: string;
  fallback_reason: PestAdviceFallbackReason | null;
  risk_level: PestRiskLevel;
  summary: string;
  recommendations: PestAdviceRecommendation[];
  warnings: string[];
  generated_at: string;
  cached: boolean;
};
export type PestScan = {
  id: number;
  plant_id: number | null;
  plant: { id: number; canonical_name: string } | null;
  image_key: string;
  image_url: string | null;
  image_hash: string;
  image: {
    mime: string;
    size: number;
    width: number | null;
    height: number | null;
  };
  model_version: string;
  model_status: string | null;
  inference_request_id: string | null;
  latency_ms: number | null;
  detection_count: number;
  detections: PestDetection[];
  advice: PestAdvice | null;
  created_at: string;
};
export type PestScanList = {
  items: PestScan[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};
export function scanPestImage(
  image: Blob,
  options: { filename?: string; plantId?: number } = {},
) {
  const form = new FormData();
  form.append("file", image, options.filename ?? "scan.jpg");
  if (options.plantId !== undefined) {
    form.append("plant_id", String(options.plantId));
  }
  return request<PestScan>("/pests/scan", {
    method: "POST",
    body: form,
  });
}
export function listPestScans(
  query: { page?: number; limit?: number; plantId?: number } = {},
) {
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.plantId !== undefined) {
    params.set("plant_id", String(query.plantId));
  }

  const search = params.toString();
  return request<PestScanList>(
    `/pests/scans${search ? `?${search}` : ""}`,
  );
}
export function getPestScan(id: number) {
  return request<PestScan>(`/pests/scans/${id}`);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return formatRateLimitMessage(
        error.retryAfterSeconds ?? DEFAULT_RETRY_AFTER_SECONDS,
      );
    }

    if (error.status === 401) {
      const message = error.message.trim();

      if (!message || message.toLowerCase() === "unauthorized") {
        return "Sesi Anda berakhir. Silakan masuk ulang.";
      }

      return message;
    }

    return error.message;
  }

  return "Tidak dapat terhubung ke server.";
}
