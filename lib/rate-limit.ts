export const DEFAULT_RETRY_AFTER_SECONDS = 60;
export const RATE_LIMIT_ERROR_TITLE = "Terlalu banyak percobaan";

const MAX_PLAUSIBLE_RETRY_AFTER_SECONDS = 60 * 60;

export function normalizeRetryAfterSeconds(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return DEFAULT_RETRY_AFTER_SECONDS;
  }

  const seconds =
    value > MAX_PLAUSIBLE_RETRY_AFTER_SECONDS ? value / 1000 : value;

  return Math.max(1, Math.ceil(seconds));
}

export function parseRetryAfter(value: string | null): number | null {
  if (!value) {
    return null;
  }

  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric > 0) {
    return normalizeRetryAfterSeconds(numeric);
  }

  const date = Date.parse(value);
  if (!Number.isNaN(date)) {
    const diff = Math.ceil((date - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  }

  return null;
}

export function formatRateLimitMessage(seconds: number): string {
  const safeSeconds = Math.max(1, Math.ceil(seconds));
  return `Terlalu banyak percobaan. Coba lagi dalam ${safeSeconds} detik.`;
}
