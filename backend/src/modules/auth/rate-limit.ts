import { createHash } from 'node:crypto';
import { getRedis } from '../../cache/client';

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
