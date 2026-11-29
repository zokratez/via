import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// The Redis client is created on first use, not at import time, so
// `next build` can collect page data without Upstash secrets. A request
// that reaches a limiter without the env vars still fails closed (throws).
let redis: Redis | null = null;

function getRedis(): Redis {
  if (redis) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error(
      "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set",
    );
  }
  redis = new Redis({ url, token });
  return redis;
}

type LimiterConfig = Omit<ConstructorParameters<typeof Ratelimit>[0], "redis">;
type LazyLimiter = Pick<Ratelimit, "limit" | "getRemaining">;

function lazyRatelimit(config: LimiterConfig): LazyLimiter {
  let instance: Ratelimit | null = null;
  const get = () => (instance ??= new Ratelimit({ ...config, redis: getRedis() }));
  return {
    limit: (...args) => get().limit(...args),
    getRemaining: (...args) => get().getRemaining(...args),
  };
}

export const coachRateLimit = lazyRatelimit({
  limiter: Ratelimit.slidingWindow(30, "1 h"),
  analytics: false,
  prefix: "rl:coach",
});

export const foodScanRateLimit = lazyRatelimit({
  limiter: Ratelimit.slidingWindow(5, "1 d"),
  analytics: false,
  prefix: "rl:food-scan",
});

export const fantasmaRateLimit = lazyRatelimit({
  // Generous safety window. The SAM-70 3-message trial / Pro gate lives
  // in /api/fantasma and this counter is consumed only after model success.
  limiter: Ratelimit.slidingWindow(120, "1 d"),
  analytics: false,
  prefix: "rl:fantasma",
});
