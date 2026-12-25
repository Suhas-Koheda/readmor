import crypto from "crypto";

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Simple in-memory sliding-window rate limiter (per serverless instance).
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Constant-time string comparison to avoid timing attacks on admin secrets.
 */
export function safeCompareSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Strips control chars and trims length to reduce prompt-injection surface.
 */
export function sanitizeDictionaryInput(raw: string, maxLen = 120): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export const ALLOWED_LANG_CODES = new Set([
  "te",
  "hi",
  "ta",
  "kn",
  "ml",
  "bn",
  "mr",
  "gu",
  "pa",
  "od",
  "en",
]);

export function sanitizeLanguageCode(raw?: string): string | undefined {
  if (typeof raw !== "string" || !raw) return undefined;
  const code = raw.trim().toLowerCase();
  return ALLOWED_LANG_CODES.has(code) ? code : undefined;
}
