import { createHash } from 'node:crypto';
import type { Context } from 'hono';
import { getConnInfo } from 'hono/bun';
import { getRedis } from '../../cache/client';
import { loadEnv } from '../../config/env';

// Behind a trusted proxy, X-Real-IP is written by the proxy itself, so clients cannot spoof it.
// X-Forwarded-For is never read: a client can put any value there.
export function clientIp(c: Context) {
  if (loadEnv().TRUST_PROXY) {
    const realIp = c.req.header('x-real-ip')?.trim();
    if (realIp) return realIp;
  }
  try {
    return getConnInfo(c).remote.address || 'unknown';
  } catch {
    return 'unknown'; // No Bun server attached, e.g. app.request() in tests.
  }
}

export async function allowAuthAttempt(action: 'login' | 'register' | 'guest', email: string) {
  return allowRateAttempt(action, email, action === 'login' ? 10 : 5, 100);
}

export async function allowRateAttempt(action: string, subject: string, subjectLimit: number, globalLimit: number) {
  const redis = await getRedis();
  const bucket = Math.floor(Date.now() / 60_000);
  const digest = createHash('sha256').update(subject.toLowerCase()).digest('hex');
  const specific = `rate:${action}:${bucket}:${digest}`;
  const global = `rate:${action}:${bucket}:global`;
  const results = await redis.multi().incr(specific).expire(specific, 120).incr(global).expire(global, 120).exec();
  return Number(results[0]) <= subjectLimit && Number(results[2]) <= globalLimit;
}
