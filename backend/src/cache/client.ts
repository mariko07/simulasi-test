import { createClient } from 'redis';
import { loadEnv } from '../config/env';

type RedisClient = ReturnType<typeof createClient>;
let client: RedisClient | undefined;

export async function getRedis() {
  const url = loadEnv().REDIS_URL;
  if (!url) throw new Error('REDIS_URL is required for Redis access');
  if (!client) {
    client = createClient({ url });
    client.on('error', error => console.error('Redis error:', error));
  }
  if (!client.isOpen) await client.connect();
  return client;
}

export async function closeRedis() {
  if (client?.isOpen) await client.quit();
  client = undefined;
}
