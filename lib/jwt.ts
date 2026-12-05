export type JwtPayload = {
  exp?: number;
  iat?: number;
  [key: string]: unknown;
};

/**
 * Membaca payload JWT tanpa memverifikasi signature.
 * Dipakai hanya untuk kebutuhan optimistis (masa berlaku cookie),
 * bukan sebagai pengganti validasi dari backend.
 */
export function decodeJwtPayload(token: string): JwtPayload | null {
  const segment = token.split(".")[1];
  if (!segment) {
    return null;
  }

  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as unknown;

    if (!payload || typeof payload !== "object") {
      return null;
    }

    return payload as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  const { exp } = decodeJwtPayload(token) ?? {};
  if (typeof exp !== "number") {
    return false;
  }

  return exp * 1000 <= Date.now() + skewSeconds * 1000;
}
