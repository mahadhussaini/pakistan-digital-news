import { Ratelimit } from "@upstash/ratelimit";
import type { NextRequest } from "next/server";
import { getRedis } from "@/lib/storage";

/**
 * Limits failed admin logins: at most MAX_FAILURES wrong passwords per
 * visitor IP address in WINDOW_MINUTES. Only failures count, and a
 * successful login clears the count.
 *
 * With Upstash Redis the count is shared by every server instance.
 * Without it (local development) it is kept in memory.
 */
const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;
const WINDOW_MS = WINDOW_MINUTES * 60 * 1000;

export interface LoginLimiter {
  /** Seconds until the visitor may try again, or 0 when they may try now. */
  retryAfter(key: string): Promise<number>;
  recordFailure(key: string): Promise<void>;
  reset(key: string): Promise<void>;
}

function redisLimiter(): LoginLimiter | null {
  const redis = getRedis();
  if (!redis) return null;
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(MAX_FAILURES, `${WINDOW_MINUTES} m`),
    prefix: "sgtv:login-fail",
    ephemeralCache: false,
  });
  return {
    async retryAfter(key) {
      const { remaining, reset } = await limiter.getRemaining(key);
      return remaining > 0 ? 0 : Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    },
    async recordFailure(key) {
      await limiter.limit(key);
    },
    async reset(key) {
      await limiter.resetUsedTokens(key);
    },
  };
}

const globalForLimiter = globalThis as unknown as { sgtvLoginFailures?: Map<string, number[]> };
const failures = (globalForLimiter.sgtvLoginFailures ??= new Map<string, number[]>());

function memoryLimiter(): LoginLimiter {
  const recent = (key: string) => (failures.get(key) ?? []).filter((t) => Date.now() - t < WINDOW_MS);
  return {
    async retryAfter(key) {
      const times = recent(key);
      if (times.length < MAX_FAILURES) return 0;
      return Math.max(1, Math.ceil((times[0] + WINDOW_MS - Date.now()) / 1000));
    },
    async recordFailure(key) {
      failures.set(key, [...recent(key), Date.now()]);
    },
    async reset(key) {
      failures.delete(key);
    },
  };
}

export function getLoginLimiter(): LoginLimiter {
  return redisLimiter() ?? memoryLimiter();
}

/** The visitor's IP address. On Vercel the first x-forwarded-for entry is set by Vercel itself. */
export function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || request.ip || "unknown";
}
