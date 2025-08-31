// lib/server/rateLimit.ts
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export type RateLimitResult = {
  limited: boolean
  remaining: number
  limit: number
  retryAfterSec: number
  resetAt: number
}

/**
 * Hit a token bucket. Returns whether you're limited and helpful metadata.
 * Key should be something like `${ip}:${route}`.
 */
export function hitRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): RateLimitResult {
  const now = Date.now()
  const existing = buckets.get(key)

  if (!existing || now >= existing.resetAt) {
    const resetAt = now + windowMs
    buckets.set(key, { count: 1, resetAt })
    return {
      limited: false,
      remaining: limit - 1,
      limit,
      retryAfterSec: Math.ceil(windowMs / 1000),
      resetAt,
    }
  }

  if (existing.count >= limit) {
    return {
      limited: true,
      remaining: 0,
      limit,
      retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
      resetAt: existing.resetAt,
    }
  }

  existing.count++
  return {
    limited: false,
    remaining: limit - existing.count,
    limit,
    retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    resetAt: existing.resetAt,
  }
}

export function setRateLimitHeaders(
  headers: Headers,
  rl: RateLimitResult
) {
  headers.set("X-RateLimit-Limit", String(rl.limit))
  headers.set("X-RateLimit-Remaining", String(rl.remaining))
  headers.set("X-RateLimit-Reset", String(Math.floor(rl.resetAt / 1000))) // unix seconds
  if (rl.limited) headers.set("Retry-After", String(rl.retryAfterSec))
}

/** Best-effort IP extraction */
export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for") || ""
  const ip =
    (fwd ? fwd.split(",")[0].trim() : undefined) ||
    req.headers.get("x-real-ip") ||
    ""
  return ip || "unknown"
}
