import { NextResponse } from "next/server";

type RegisterBody = {
  username?: string;
  email?: string;
  password?: string;
  provinceId?: string;
  regencyId?: string;
  districtId?: string;
  villageId?: string;
  adm4?: string;
  address?: string;
};

const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/+$/, "");

function messageFrom(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message: unknown }).message;
    if (Array.isArray(message)) {
      return message
        .filter((item): item is string => typeof item === "string")
        .join(", ");
    }
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return fallback;
}

export async function POST(request: Request) {
  let body: RegisterBody;

  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { error: "Data pendaftaran tidak valid." },
      { status: 400 },
    );
  }

  const username = body.username?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const provinceId = body.provinceId?.trim() ?? "";
  const regencyId = body.regencyId?.trim() ?? "";
  const districtId = body.districtId?.trim() ?? "";
  const villageId = body.villageId?.trim() ?? "";
  const adm4 = body.adm4?.trim() ?? "";
  const address = body.address?.trim() ?? "";

  if (
    !username ||
    !email ||
    !password ||
    !provinceId ||
    !regencyId ||
    !districtId ||
    !villageId ||
    !adm4
  ) {
    return NextResponse.json(
      { error: "Lengkapi semua data akun dan lokasi lahan." },
      { status: 400 },
    );
  }

  if (username.length < 3 || username.length > 20) {
    return NextResponse.json(
      { error: "Username harus 3-20 karakter." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Format email tidak valid." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Kata sandi minimal 8 karakter." },
      { status: 400 },
    );
  }

  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: "API_BASE_URL belum diatur." },
      { status: 500 },
    );
  }

  let registerResponse: Response;

  try {
    registerResponse = await fetch(`${API_BASE_URL}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        email,
        password,
        province_id: provinceId,
        regency_id: regencyId,
        district_id: districtId,
        village_id: villageId,
        adm4,
        ...(address ? { address } : {}),
      }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Tidak dapat terhubung ke server." },
      { status: 503 },
    );
  }

  const registerBody = (await registerResponse.json().catch(() => null)) as {
    _safeuser?: unknown;
  } | null;

  if (!registerResponse.ok) {
    return NextResponse.json(
      {
        error: messageFrom(registerBody, "Pendaftaran gagal."),
      },
      { status: registerResponse.status },
    );
  }

  let loginResponse: Response;

  try {
    loginResponse = await fetch(`${API_BASE_URL}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        ok: true,
        authenticated: false,
        registered: true,
        message: "Akun berhasil dibuat. Silakan masuk.",
      },
      { status: 201 },
    );
  }

  const loginBody = (await loginResponse.json().catch(() => null)) as {
    access_token?: string;
    user?: unknown;
  } | null;

  if (!loginResponse.ok || !loginBody?.access_token) {
    return NextResponse.json(
      {
        ok: true,
        authenticated: false,
        registered: true,
        message: "Akun berhasil dibuat. Silakan masuk.",
      },
      { status: 201 },
    );
  }

  const response = NextResponse.json(
    {
      ok: true,
      authenticated: true,
      user: loginBody.user ?? registerBody?._safeuser ?? null,
    },
    { status: 201 },
  );

  response.cookies.set("akutani_token", loginBody.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
