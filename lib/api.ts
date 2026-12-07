const BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";
const TOKEN_KEY = "akutani_token";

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

export type LoginResponse = {
  access_token: string;
  token_type: "Bearer";
  expires_in: string;
  user: User;
  message: string;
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
  rain_tolerance: string | null;
  water_need: string | null;
  light_need: string | null;
  suitable_months: string | null;
  soil_notes: string | null;
  source: "AI" | "CURATED";
  verified: boolean;
  aliases?: Array<{ id: number; alias: string }>;
};

export type WeatherNow = {
  temp: number;
  humidity: number;
  wind: number;
  description: string;
  location: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveToken(
  token: string,
  maxAgeSeconds = 60 * 60 * 24 * 7,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

function extractMessage(body: unknown): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message: unknown }).message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Terjadi kesalahan. Coba lagi.";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(extractMessage(body), response.status);
  }
  return (await response.json()) as T;
}

export function login(input: {
  email?: string;
  username?: string;
  password: string;
}) {
  return request<LoginResponse>("/api/users/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
  province_id: string;
  regency_id: string;
  district_id: string;
  village_id: string;
  adm4: string;
  address?: string;
};

export function register(input: RegisterInput) {
  return request<{ _safeuser: User; message: string }>("/api/users/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getProfile() {
  return request<User>("/api/users/profile");
}

export function resolvePlant(name: string, aliases: string[] = []) {
  return request<Plant>("/api/plants/resolve", {
    method: "POST",
    body: JSON.stringify({ name, aliases }),
  });
}

type BmkgEntry = {
  local_datetime: string;
  t: number;
  hu: number;
  ws: number;
  weather_desc: string;
};

type BmkgResponse = {
  lokasi?: {
    provinsi?: string;
    kotkab?: string;
    kecamatan?: string;
    desa?: string;
  };
  data?: Array<{ cuaca?: BmkgEntry[][] }>;
};

export async function getWeatherNow(adm4: string): Promise<WeatherNow> {
  const body = await request<BmkgResponse>(
    `/api/bmkg/weather?adm4=${encodeURIComponent(adm4)}`,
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
  const l = body.lokasi ?? {};
  return {
    temp: closest.t,
    humidity: closest.hu,
    wind: closest.ws,
    description: closest.weather_desc,
    location: [l.desa, l.kecamatan, l.kotkab].filter(Boolean).join(", "),
  };
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Tidak dapat terhubung ke server.";
}
