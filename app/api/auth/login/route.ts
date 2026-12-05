import { NextResponse } from "next/server";
import { ApiError, apiFetch, extractAccessToken } from "@/lib/api";
import { setSessionCookie } from "@/lib/session";

type LoginRequestBody = {
  identifier?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  let body: LoginRequestBody;

  try {
    body = (await request.json()) as LoginRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Data login tidak valid." },
      { status: 400 },
    );
  }

  const identifier =
    typeof body.identifier === "string" ? body.identifier.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Email/username dan kata sandi wajib diisi." },
      { status: 400 },
    );
  }

  const credentials: { email?: string; username?: string; password: string } = {
    password,
  };

  if (identifier.includes("@")) {
    credentials.email = identifier.toLowerCase();
  } else {
    credentials.username = identifier;
  }

  try {
    const result = await apiFetch<unknown>("/api/users/login", {
      method: "POST",
      body: credentials,
    });

    const token = extractAccessToken(result);

    if (!token) {
      return NextResponse.json(
        { error: "Server tidak mengembalikan token autentikasi." },
        { status: 502 },
      );
    }

    await setSessionCookie(token);

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    throw error;
  }
}
