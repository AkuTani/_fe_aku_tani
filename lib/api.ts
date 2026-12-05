const API_BASE_URL = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  ""
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string;
};

const MESSAGE_TRANSLATIONS: Array<[RegExp, string]> = [
  [
    /invalid username\/email or password/i,
    "Email/username atau kata sandi salah.",
  ],
  [/unauthorized/i, "Sesi Anda tidak valid, silakan masuk kembali."],
  [
    /already exists|already registered|duplicate/i,
    "Email atau username sudah terdaftar.",
  ],
  [/user not found/i, "Akun tidak ditemukan."],
];

function translateMessage(message: string): string {
  for (const [pattern, translation] of MESSAGE_TRANSLATIONS) {
    if (pattern.test(message)) {
      return translation;
    }
  }

  return message;
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === "string" && payload.trim()) {
    return translateMessage(payload.trim());
  }

  if (payload && typeof payload === "object") {
    const { message } = payload as { message?: unknown };

    if (Array.isArray(message) && message.length > 0) {
      return translateMessage(
        message
          .filter((item): item is string => typeof item === "string")
          .join(", "),
      );
    }

    if (typeof message === "string" && message.trim()) {
      return translateMessage(message.trim());
    }
  }

  return `Permintaan ke server gagal (${status}).`;
}

export async function apiFetch<T>(
  path: string,
  { body, token, headers, ...init }: ApiFetchOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      "Konfigurasi API belum diatur. Tambahkan API_BASE_URL pada environment.",
      500,
    );
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Layanan autentikasi tidak dapat dijangkau. Coba lagi.",
      503,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload, response.status),
      response.status,
    );
  }

  return payload as T;
}

const TOKEN_KEYS = [
  "access_token",
  "accessToken",
  "token",
  "jwt",
  "id_token",
  "idToken",
];

export function extractAccessToken(payload: unknown): string | null {
  const visited = new Set<unknown>();

  function walk(value: unknown, depth: number): string | null {
    if (!value || typeof value !== "object" || depth > 4) {
      return null;
    }

    if (visited.has(value)) {
      return null;
    }

    visited.add(value);

    const record = value as Record<string, unknown>;

    for (const key of TOKEN_KEYS) {
      const candidate = record[key];
      if (typeof candidate === "string" && candidate.split(".").length === 3) {
        return candidate;
      }
    }

    for (const nested of Object.values(record)) {
      const found = walk(nested, depth + 1);
      if (found) {
        return found;
      }
    }

    return null;
  }

  return walk(payload, 0);
}
