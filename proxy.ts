import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "akutani_token";

/** Halaman yang butuh sesi; dicek optimistis lewat keberadaan cookie. */
const PROTECTED_PREFIXES = ["/home", "/profil", "/tanaman", "/pindai", "/riwayat"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !request.cookies.get(SESSION_COOKIE)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/home",
    "/home/:path*",
    "/profil",
    "/profil/:path*",
    "/tanaman",
    "/tanaman/:path*",
    "/pindai",
    "/pindai/:path*",
    "/riwayat",
    "/riwayat/:path*",
  ],
};
