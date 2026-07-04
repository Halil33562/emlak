import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Örn: aynı kullanıcı/IP 10 dakikada en fazla 3 ilan girebilir
export const ilanRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '10 m'),
  prefix: 'ratelimit:ilan',
});

// Örn: mesaj gönderme - 1 dakikada en fazla 5 mesaj
export const mesajRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  prefix: 'ratelimit:mesaj',
});

/**
 * Kullanım (bir Server Action veya Route Handler içinde):
 *   const { success } = await ilanRateLimit.limit(userId);
 *   if (!success) return { error: 'Çok fazla istek, birazdan tekrar dene.' };
 */
