import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  DEFAULT_RETRY_AFTER_SECONDS,
  parseRetryAfter,
} from "@/lib/rate-limit";

const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/+$/, "");
const CATALOG_API_BASE_URL = (process.env.CATALOG_API_BASE_URL ?? "").replace(
  /\/+$/,
  "",
);
const ALLOWED_PREFIXES = new Set(["users", "plants", "bmkg", "chat", "pests"]);
const CATALOG_PREFIXES = new Set(["plants", "bmkg"]);
const RATE_LIMIT_HEADERS = [
  "retry-after",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
] as const;

async function handler(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;

  if (path.length === 0 || !ALLOWED_PREFIXES.has(path[0])) {
    return NextResponse.json(
      { error: "Endpoint tidak diizinkan." },
      { status: 404 },
    );
  }

  const baseUrl = CATALOG_PREFIXES.has(path[0])
    ? CATALOG_API_BASE_URL || API_BASE_URL
    : API_BASE_URL;

  if (!baseUrl) {
    return NextResponse.json(
      { error: "API_BASE_URL belum diatur." },
      { status: 500 },
    );
  }

  const token = (await cookies()).get("akutani_token")?.value;
  const url = new URL(request.url);
  const target = `${baseUrl}/api/${path.join("/")}${url.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");

  if (contentType) headers.set("Content-Type", contentType);
  if (accept) headers.set("Accept", accept);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  // arrayBuffer, bukan text(): multipart/form-data berisi byte biner gambar
  // yang akan rusak jika didekode sebagai UTF-8.
  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    const text = await upstream.text();
    const responseHeaders: Record<string, string> = {
      "Content-Type":
        upstream.headers.get("content-type") ?? "application/json",
    };

    for (const name of RATE_LIMIT_HEADERS) {
      const value = upstream.headers.get(name);
      if (!value) {
        continue;
      }

      responseHeaders[name] =
        name === "retry-after"
          ? String(parseRetryAfter(value) ?? DEFAULT_RETRY_AFTER_SECONDS)
          : value;
    }

    return new NextResponse(text, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { error: "Tidak dapat terhubung ke server." },
      { status: 503 },
    );
  }
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
