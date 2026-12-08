import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/+$/, "");
const ALLOWED_PREFIXES = new Set(["users", "plants", "bmkg", "chat"]);

async function handler(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;

  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: "API_BASE_URL belum diatur." },
      { status: 500 },
    );
  }

  if (path.length === 0 || !ALLOWED_PREFIXES.has(path[0])) {
    return NextResponse.json(
      { error: "Endpoint tidak diizinkan." },
      { status: 404 },
    );
  }

  const token = (await cookies()).get("akutani_token")?.value;
  const url = new URL(request.url);
  const target = `${API_BASE_URL}/api/${path.join("/")}${url.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");

  if (contentType) headers.set("Content-Type", contentType);
  if (accept) headers.set("Accept", accept);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.text();

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    const text = await upstream.text();

    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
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
