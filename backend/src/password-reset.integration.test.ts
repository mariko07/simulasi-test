import { expect, it } from 'bun:test';
import { createHash, randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { passwordResetTokens, pointLedger, users } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL ? it : it.skip;
const origin = 'http://localhost:3000';
const app = createApp(origin);
const json = (body: unknown, cookie?: string) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: origin } : {}) }, body: JSON.stringify(body) });

run('password reset by email token', async () => {
  const db = getDb(), email = `reset-${crypto.randomUUID()}@example.test`; let userId = '';
  const previous = { NODE_ENV: process.env.NODE_ENV, SMTP_HOST: process.env.SMTP_HOST };
  try {
    const registered = await app.request('/api/v1/auth/register', json({ name: 'Reset Tester', email, password: 'OldPassword1' }));
    expect(registered.status).toBe(201);
    const oldSession = registered.headers.get('set-cookie')!.split(';')[0];
    userId = (await registered.json() as { data: { user: { id: string } } }).data.user.id;

    // Production without SMTP refuses instead of pretending to send.
    process.env.NODE_ENV = 'production'; delete process.env.SMTP_HOST;
    expect((await app.request('/api/v1/auth/password/forgot', json({ email }))).status).toBe(503);
    process.env.NODE_ENV = 'development';

    // Known and unknown emails get the same answer; only the known one gets a token.
    const log = console.log; console.log = () => undefined;
    try {
      expect((await app.request('/api/v1/auth/password/forgot', json({ email }))).status).toBe(200);
      expect((await app.request('/api/v1/auth/password/forgot', json({ email: `none-${crypto.randomUUID()}@example.test` }))).status).toBe(200);
    } finally { console.log = log; }
    expect((await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.userId, userId))).length).toBe(1);

    // The emailed token is not readable here, so plant a known one the same way the server stores it.
    const token = randomBytes(32).toString('base64url'), now = new Date();
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
    await db.insert(passwordResetTokens).values({ id: crypto.randomUUID(), userId, tokenHash: createHash('sha256').update(token).digest('hex'), expiresAt: new Date(now.getTime() + 60_000), createdAt: now });

    expect((await app.request('/api/v1/auth/password/reset', json({ token: randomBytes(32).toString('base64url'), password: 'NewPassword1' }))).status).toBe(400);
    expect((await app.request('/api/v1/auth/password/reset', json({ token, password: '123' }))).status).toBe(400);
    expect((await app.request('/api/v1/auth/password/reset', json({ token, password: 'NewPassword1' }))).status).toBe(200);
    // Single use, and every old session is signed out.
    expect((await app.request('/api/v1/auth/password/reset', json({ token, password: 'Another1' }))).status).toBe(400);
    expect((await app.request('/api/v1/member/data', { headers: { Cookie: oldSession } })).status).toBe(401);
    expect((await app.request('/api/v1/auth/login', json({ email, password: 'OldPassword1' }))).status).toBe(401);
    expect((await app.request('/api/v1/auth/login', json({ email, password: 'NewPassword1' }))).status).toBe(200);

    // Expired tokens are refused.
    const expired = randomBytes(32).toString('base64url');
    await db.insert(passwordResetTokens).values({ id: crypto.randomUUID(), userId, tokenHash: createHash('sha256').update(expired).digest('hex'), expiresAt: new Date(now.getTime() - 1000), createdAt: now });
    expect((await app.request('/api/v1/auth/password/reset', json({ token: expired, password: 'NewPassword2' }))).status).toBe(400);
  } finally {
    process.env.NODE_ENV = previous.NODE_ENV;
    if (previous.SMTP_HOST !== undefined) process.env.SMTP_HOST = previous.SMTP_HOST;
    if (userId) {
      await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
      await db.delete(pointLedger).where(eq(pointLedger.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
    }
    await closeRedis(); await closeDatabase();
  }
});
