import { expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { pointLedger, users } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL ? it : it.skip;
const app = createApp('http://localhost:3000');
const json = (body: unknown, cookie?: string) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(body) });
const sessionOf = (response: Response) => response.headers.get('set-cookie')!.split(';')[0];

run('a signed-in member changes the password and other devices are signed out', async () => {
  const email = `password-${crypto.randomUUID()}@example.test`;
  let userId = '';
  try {
    const registered = await app.request('/api/v1/auth/register', json({ name: 'Password Tester', email, password: 'OldPassword123!' }));
    const first = sessionOf(registered);
    userId = (await registered.json() as { data: { user: { id: string } } }).data.user.id;
    const other = sessionOf(await app.request('/api/v1/auth/login', json({ email, password: 'OldPassword123!' })));
    const change = (body: unknown, cookie?: string) => app.request('/api/v1/auth/password/change', json(body, cookie));
    const me = async (cookie: string) => (await app.request('/api/v1/auth/me', { headers: { Cookie: cookie } })).status;

    expect((await change({ currentPassword: 'OldPassword123!', newPassword: 'NewPassword123!' })).status).toBe(401);
    expect((await change({ currentPassword: 'wrong', newPassword: 'NewPassword123!' }, first)).status).toBe(400);
    expect((await change({ currentPassword: 'OldPassword123!', newPassword: '123' }, first)).status).toBe(400);
    const changed = await change({ currentPassword: 'OldPassword123!', newPassword: 'NewPassword123!' }, first);
    expect(changed.status).toBe(200);
    expect(await me(sessionOf(changed))).toBe(200);
    expect(await me(first)).toBe(401);
    expect(await me(other)).toBe(401);
    expect((await app.request('/api/v1/auth/login', json({ email, password: 'OldPassword123!' }))).status).toBe(401);
    expect((await app.request('/api/v1/auth/login', json({ email, password: 'NewPassword123!' }))).status).toBe(200);
  } finally {
    if (userId) {
      await getDb().delete(pointLedger).where(eq(pointLedger.userId, userId));
      await getDb().delete(users).where(eq(users.id, userId));
    }
    await closeRedis(); await closeDatabase();
  }
});
