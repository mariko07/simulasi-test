import { expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { appSettings, pointLedger, users } from './db/schema';
import { imageDir } from './modules/uploads/routes';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');
const origin = 'http://localhost:3000';
const json = (method: string, body: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: origin } : {}) }, body: JSON.stringify(body) });
const upload = (bytes: Uint8Array<ArrayBuffer>, cookie: string) => {
  const body = new FormData(); body.set('file', new File([bytes], 'logo.png', { type: 'image/png' }));
  return app.request('/api/v1/admin/uploads/branding-images', { method: 'POST', headers: { Cookie: cookie, Origin: origin }, body });
};

run('super admin replaces and resets the site logo', async () => {
  const db = getDb(), email = `branding-${crypto.randomUUID()}@example.test`;
  const previous = await db.query.appSettings.findFirst({ where: eq(appSettings.key, 'branding') });
  let logoUrl = '';
  try {
    const login = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }));
    const admin = login.headers.get('set-cookie')!.split(';')[0];
    const registered = await app.request('/api/v1/auth/register', json('POST', { name: 'Branding Tester', email, password: 'TestPassword123!' }));
    const member = registered.headers.get('set-cookie')!.split(';')[0];
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);

    expect((await upload(png, member)).status).toBe(403);
    expect((await upload(new TextEncoder().encode('<svg onload="alert(1)"/>'), admin)).status).toBe(400);
    const uploaded = await upload(png, admin);
    expect(uploaded.status).toBe(201);
    logoUrl = (await uploaded.json() as { data: { url: string } }).data.url;
    expect((await app.request(`/api/v1${logoUrl}`)).headers.get('content-type')).toBe('image/png');

    const path = '/api/v1/admin/settings/branding', value = { logoUrl, showText: false };
    expect((await app.request(path, json('PUT', value))).status).toBe(401);
    expect((await app.request(path, json('PUT', value, member))).status).toBe(403);
    expect((await app.request(path, json('PUT', { ...value, logoUrl: 'https://attacker.example/logo.png' }, admin))).status).toBe(400);
    expect((await app.request(path, json('PUT', value, admin))).status).toBe(200);
    expect(await (await app.request('/api/v1/branding')).json()).toEqual({ data: value });

    expect((await app.request(path, json('PUT', { logoUrl: null, showText: true }, admin))).status).toBe(200);
    expect(await (await app.request('/api/v1/branding')).json()).toEqual({ data: { logoUrl: null, showText: true } });
  } finally {
    await db.delete(appSettings).where(eq(appSettings.key, 'branding'));
    if (previous) await db.insert(appSettings).values(previous);
    const tester = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (tester) {
      await db.delete(pointLedger).where(eq(pointLedger.userId, tester.id)); // signup bonus
      await db.delete(users).where(eq(users.id, tester.id));
    }
    if (logoUrl) await unlink(join(imageDir('branding'), logoUrl.split('/').pop()!)).catch(() => undefined);
    await closeRedis(); await closeDatabase();
  }
});
