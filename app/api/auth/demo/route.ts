import { NextResponse } from "next/server";

type DemoAuthPayload =
  | {
      action: "login";
      identifier: string;
      password: string;
    }
  | {
      action: "register";
      username: string;
      email: string;
      password: string;
      adm4: string;
    };

const SESSION_COOKIE = "akutani_demo_session";

export async function POST(request: Request) {
  let payload: DemoAuthPayload;

  try {
    payload = (await request.json()) as DemoAuthPayload;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "Data autentikasi tidak valid." }, { status: 400 });
    }
    throw error;
  }

  if (
    payload.action === "login" &&
    payload.identifier.trim() &&
    payload.password
  ) {
    // TODO: sambungkan ke API NestJS
  } else if (
    payload.action === "register" &&
    payload.username.trim() &&
    payload.email.trim() &&
    payload.password &&
    payload.adm4.trim()
  ) {
    // TODO: sambungkan ke API NestJS
  } else {
    return Response.json(
      { error: "Lengkapi data autentikasi sebelum melanjutkan." },
      { status: 400 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, crypto.randomUUID(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
