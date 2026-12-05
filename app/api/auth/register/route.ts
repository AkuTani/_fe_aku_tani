import { NextResponse } from "next/server";
import { ApiError, apiFetch, extractAccessToken } from "@/lib/api";
import { setSessionCookie } from "@/lib/session";

type RegisterRequestBody = {
  username?: unknown;
  email?: unknown;
  password?: unknown;
  provinceId?: unknown;
  regencyId?: unknown;
  districtId?: unknown;
  villageId?: unknown;
  adm4?: unknown;
  address?: unknown;
};

const REQUIRED_FIELDS: Array<{ key: keyof RegisterRequestBody; label: string }> = [
  { key: "username", label: "Username" },
  { key: "email", label: "Email" },
  { key: "password", label: "Kata sandi" },
  { key: "provinceId", label: "Provinsi" },
  { key: "regencyId", label: "Kabupaten/Kota" },
  { key: "districtId", label: "Kecamatan" },
  { key: "villageId", label: "Kelurahan/Desa" },
  { key: "adm4", label: "Kode ADM4" },
];

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: RegisterRequestBody;

  try {
    body = (await request.json()) as RegisterRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Data pendaftaran tidak valid." },
      { status: 400 },
    );
  }

  const missing = REQUIRED_FIELDS.filter(({ key }) => !asString(body[key]));

  if (missing.length > 0) {
    return NextResponse.json(
      {
        error: `Lengkapi data berikut: ${missing.map(({ label }) => label).join(", ")}.`,
      },
      { status: 400 },
    );
  }

  const username = asString(body.username);
  const email = asString(body.email).toLowerCase();
  const password = asString(body.password);
  const address = asString(body.address);

  if (username.length < 3 || username.length > 20) {
    return NextResponse.json(
      { error: "Username harus 3-20 karakter." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Kata sandi minimal 8 karakter." },
      { status: 400 },
    );
  }

  const payload = {
    username,
    email,
    password,
    province_id: asString(body.provinceId),
    regency_id: asString(body.regencyId),
    district_id: asString(body.districtId),
    village_id: asString(body.villageId),
    adm4: asString(body.adm4),
    ...(address ? { address } : {}),
  };

  try {
    const result = await apiFetch<unknown>("/api/users/register", {
      method: "POST",
      body: payload,
    });

    const token = extractAccessToken(result);

    if (token) {
      await setSessionCookie(token);
    }

    return NextResponse.json(
      { ok: true, authenticated: Boolean(token) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    throw error;
  }
}
