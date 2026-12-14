import { afterAll, expect, it } from 'bun:test';
import { createApp } from './app';
import { closeRedis } from './cache/client';

const run = process.env.REDIS_URL ? it : it.skip;
const app = createApp('http://localhost:3000');

afterAll(async () => { await closeRedis(); });

run('rejects a Google credential that is not a valid ID token for our client', async () => {
  const previous = process.env.GOOGLE_CLIENT_ID;
  process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
  try {
    const response = await app.request('/api/v1/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: 'not.a.jwt'.padEnd(40, 'x') }) });
    expect(response.status).toBe(401);
    expect((await response.json() as { error: { code: string } }).error.code).toBe('INVALID_GOOGLE_TOKEN');
    expect(response.headers.get('set-cookie')).toBeNull();
  } finally {
    if (previous === undefined) delete process.env.GOOGLE_CLIENT_ID; else process.env.GOOGLE_CLIENT_ID = previous;
  }
});
