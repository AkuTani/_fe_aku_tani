import { NextResponse } from "next/server";
import {
  DEFAULT_RETRY_AFTER_SECONDS,
  parseRetryAfter,
} from "@/lib/rate-limit";

type LoginBody = {
  email?: string;
  password?: string;
};

const RATE_LIMIT_HEADERS = [
  "retry-after",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
] as const;

function forwardedRateLimitHeaders(upstream: Response): HeadersInit {
  const headers: Record<string, string> = {};

  for (const name of RATE_LIMIT_HEADERS) {
    const value = upstream.headers.get(name);
    if (!value) {
      continue;
    }

    headers[name] =
      name === "retry-after"
        ? String(parseRetryAfter(value) ?? DEFAULT_RETRY_AFTER_SECONDS)
        : value;
  }

  return headers;
}

function retryAfterSeconds(upstream: Response): number {
  return (
    parseRetryAfter(upstream.headers.get("retry-after")) ??
    DEFAULT_RETRY_AFTER_SECONDS
  );
}

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: "Data login tidak valid." },
      { status: 400 },
    );
  }

  const email = body.email?.trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email dan password wajib diisi." },
      { status: 400 },
    );
  }

  const apiBase = (process.env.API_BASE_URL ?? "").replace(/\/+$/, "");

  if (!apiBase) {
    return NextResponse.json(
      { error: "API_BASE_URL belum diatur." },
      { status: 500 },
    );
  }

  let upstream: Response;

  try {
    upstream = await fetch(`${apiBase}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Tidak dapat terhubung ke server autentikasi." },
      { status: 503 },
    );
  }

  const payload = await upstream.json().catch(() => null);

  if (!upstream.ok) {
    if (upstream.status === 429) {
      const retryAfter = retryAfterSeconds(upstream);

      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${retryAfter} detik.`,
          retryAfter,
        },
        { status: 429, headers: forwardedRateLimitHeaders(upstream) },
      );
    }

    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : (payload?.message ?? "Email atau password salah.");

    return NextResponse.json(
      { error: message },
      { status: upstream.status, headers: forwardedRateLimitHeaders(upstream) },
    );
  }

  if (!payload?.access_token) {
    return NextResponse.json(
      { error: "Server tidak mengembalikan token." },
      { status: 502 },
    );
  }

  const response = NextResponse.json({
    ok: true,
    user: payload.user ?? null,
  });

  response.cookies.set("akutani_token", payload.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
