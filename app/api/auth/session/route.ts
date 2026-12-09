import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const SESSION_COOKIE = "akutani_token";

/**
 * Cek token JWT tanpa membuka database. Tanda tangan tetap hanya diverifikasi
 * backend; di sini cukup memastikan token masih berbentuk JWT dan belum
 * kedaluwarsa, sehingga cookie yang rusak/dihapus sebagian langsung ditolak.
 */
function isTokenUsable(token: string): boolean {
  const payload = token.split(".")[1];
  if (!payload) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { exp?: unknown };

    if (typeof decoded.exp !== "number") return true;
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

/**
 * Cek ringan keberadaan cookie sesi. Sengaja tidak memanggil backend supaya
 * bisa dipolling tiap detik tanpa membebani database.
 */
export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (!token || !isTokenUsable(token)) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { authenticated: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
