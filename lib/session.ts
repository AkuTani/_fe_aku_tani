import { cookies } from "next/headers";
import { decodeJwtPayload } from "@/lib/jwt";

export const SESSION_COOKIE = "akutani_session";

const FALLBACK_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function resolveExpiry(token: string): Date {
  const { exp } = decodeJwtPayload(token) ?? {};

  if (typeof exp === "number") {
    const expiry = new Date(exp * 1000);
    if (expiry.getTime() > Date.now()) {
      return expiry;
    }
  }

  return new Date(Date.now() + FALLBACK_MAX_AGE_SECONDS * 1000);
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: resolveExpiry(token),
  });
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
