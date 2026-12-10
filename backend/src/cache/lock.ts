import { randomBytes } from 'node:crypto';
import { getRedis } from './client';

export async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const redis = await getRedis();
  const token = randomBytes(16).toString('hex');
  let acquired = false;
  for (let attempt = 0; attempt < 20; attempt++) {
    if (await redis.set(`lock:${key}`, token, { NX: true, EX: 15 }) === 'OK') { acquired = true; break; }
    await Bun.sleep(50);
  }
  if (!acquired) throw new Error('RESOURCE_BUSY');
  try { return await fn(); }
  finally { await redis.eval("if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", { keys: [`lock:${key}`], arguments: [token] }); }
}
