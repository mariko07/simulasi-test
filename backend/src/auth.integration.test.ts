import { describe, expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb, getPool } from './db/client';
import { pointLedger, users } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');

function json(method: string, body: unknown, cookie?: string) {
  return { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(body) };
}

describe('MySQL, Redis, authentication, and authorization', () => {
  run('connects and completes the registration to logout flow', async () => {
    const email = `integration-${crypto.randomUUID()}@example.test`;
    let userId: string | undefined;
    try {
      const ready = await app.request('/api/v1/ready');
      expect(ready.status).toBe(200);
      expect((await ready.json() as { checks: { mysql: boolean; redis: boolean } }).checks).toEqual({ mysql: true, redis: true });
      const [rows] = await getPool().query('SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ?', ['simulasi_test']);
      expect(Number((rows as { count: number }[])[0].count)).toBeGreaterThanOrEqual(14);

      const registered = await app.request('/api/v1/auth/register', json('POST', { name: 'Integration User', email, password: 'TestPassword123!' }));
      expect(registered.status).toBe(201);
      const created = await registered.json() as { data: { user: { id: string; points: number; role: string } } };
      userId = created.data.user.id;
      expect(created.data.user.points).toBe(35);
      expect(created.data.user.role).toBe('member');
      const stored = await getDb().query.users.findFirst({ where: eq(users.id, userId) });
      expect(stored?.passwordHash).toStartWith('$argon2id$');
      expect(stored?.passwordHash).not.toContain('TestPassword123!');

      const duplicate = await app.request('/api/v1/auth/register', json('POST', { name: 'Integration User', email, password: 'TestPassword123!' }));
      expect(duplicate.status).toBe(409);
      const badLogin = await app.request('/api/v1/auth/login', json('POST', { email, password: 'wrong' }));
      expect(badLogin.status).toBe(401);
      const login = await app.request('/api/v1/auth/login', json('POST', { email, password: 'TestPassword123!' }));
      expect(login.status).toBe(200);
      const cookie = login.headers.get('set-cookie')!.split(';')[0];
      expect(cookie).toContain('simulasi_session=');
      expect((await app.request('/api/v1/auth/logout', { method: 'POST', headers: { Cookie: cookie, Origin: 'https://attacker.example' } })).status).toBe(403);
      expect((await app.request('/api/v1/auth/logout', { method: 'POST', headers: { Cookie: cookie } })).status).toBe(403);
      const me = await app.request('/api/v1/auth/me', { headers: { Cookie: cookie } });
      expect(me.status).toBe(200);
      const denied = await app.request('/api/v1/admin/finance-access', { headers: { Cookie: cookie } });
      expect(denied.status).toBe(403);
      const logout = await app.request('/api/v1/auth/logout', json('POST', {}, cookie));
      expect(logout.status).toBe(200);
      const revoked = await app.request('/api/v1/auth/me', { headers: { Cookie: cookie } });
      expect(revoked.status).toBe(401);

      const adminLogin = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }));
      expect(adminLogin.status).toBe(200);
      const adminCookie = adminLogin.headers.get('set-cookie')!.split(';')[0];
      const allowed = await app.request('/api/v1/admin/finance-access', { headers: { Cookie: adminCookie } });
      expect(allowed.status).toBe(200);
      await app.request('/api/v1/auth/logout', json('POST', {}, adminCookie));

      const seededMember = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_MEMBER_EMAIL, password: process.env.SEED_MEMBER_PASSWORD }));
      expect(seededMember.status).toBe(200);
      const seededMemberCookie = seededMember.headers.get('set-cookie')!.split(';')[0];
      const seededMemberMe = await app.request('/api/v1/auth/me', { headers: { Cookie: seededMemberCookie } });
      expect((await seededMemberMe.json() as { data: { user: { role: string } } }).data.user.role).toBe('member');
      await app.request('/api/v1/auth/logout', json('POST', {}, seededMemberCookie));

      const limitedEmail = `limited-${crypto.randomUUID()}@example.test`;
      for (let attempt = 0; attempt < 10; attempt++) {
        const failed = await app.request('/api/v1/auth/login', json('POST', { email: limitedEmail, password: 'invalid' }));
        expect(failed.status).toBe(401);
      }
      const limited = await app.request('/api/v1/auth/login', json('POST', { email: limitedEmail, password: 'invalid' }));
      expect(limited.status).toBe(429);
    } finally {
      if (userId) {
        await getDb().delete(pointLedger).where(eq(pointLedger.userId, userId));
        await getDb().delete(users).where(eq(users.id, userId));
      }
      await closeRedis();
      await closeDatabase();
    }
  });
});
