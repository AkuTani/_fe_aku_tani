const BASE_URL = "/api/proxy";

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
  ) {
    super(message);
    this.name = "ApiError";
  }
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

  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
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

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda berakhir. Silakan masuk ulang.";
    }

    return error.message;
  }

  return "Tidak dapat terhubung ke server.";
}
