import { afterAll, expect, it } from 'bun:test';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase } from './db/client';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const memberOrigin = 'https://member.example.test', adminOrigin = 'https://backoffice.example.test';
const memberHost = 'member.example.test', adminHost = 'backoffice.example.test';
const app = createApp(memberOrigin);

type Init = { host: string; method?: string; body?: unknown; cookie?: string; origin?: string };
const call = (path: string, { host, method = 'GET', body, cookie, origin }: Init) => app.request(`/api/v1${path}`, {
  method,
  headers: { Host: host, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...(origin ? { Origin: origin } : {}) },
  ...(body ? { body: JSON.stringify(body) } : {}),
});
const errorCode = async (response: Response) => (await response.json() as { error: { code: string } }).error.code;
const cookieOf = (response: Response) => response.headers.get('set-cookie')!.split(';')[0];

afterAll(async () => { await closeRedis(); await closeDatabase(); });

run('split mode keeps staff on the backoffice domain and members on the member domain', async () => {
  const saved = { member: process.env.FRONTEND_ORIGIN, admin: process.env.ADMIN_ORIGIN };
  process.env.FRONTEND_ORIGIN = memberOrigin; process.env.ADMIN_ORIGIN = adminOrigin;
  const staff = { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD };
  const member = { email: process.env.SEED_MEMBER_EMAIL, password: process.env.SEED_MEMBER_PASSWORD };
  try {
    // --- sign-in rules
    const memberLogin = await call('/auth/login', { host: memberHost, method: 'POST', body: member });
    expect(memberLogin.status).toBe(200);
    const memberCookie = cookieOf(memberLogin);

    const staffOnMember = await call('/auth/login', { host: memberHost, method: 'POST', body: staff });
    expect(staffOnMember.status).toBe(401);
    expect(await errorCode(staffOnMember)).toBe('INVALID_CREDENTIALS');
    expect(staffOnMember.headers.get('set-cookie')).toBeNull();

    const memberOnAdmin = await call('/auth/login', { host: adminHost, method: 'POST', body: member });
    expect(memberOnAdmin.status).toBe(403);
    expect(await errorCode(memberOnAdmin)).toBe('NOT_STAFF');
    expect(memberOnAdmin.headers.get('set-cookie')).toBeNull();

    expect((await call('/auth/login', { host: 'localhost:4000', method: 'POST', body: staff })).status).toBe(403);

    const staffLogin = await call('/auth/login', { host: adminHost, method: 'POST', body: staff });
    expect(staffLogin.status).toBe(200);
    const staffCookie = cookieOf(staffLogin);

    // --- the backoffice has no registration, guest sessions or Google sign-in
    for (const path of ['/auth/register', '/auth/guest', '/auth/google']) {
      const response = await call(path, { host: adminHost, method: 'POST', body: { name: 'X Tester', email: 'x@example.test', password: 'Password1', credential: 'x'.repeat(40) } });
      expect([path, response.status]).toEqual([path, 403]);
      expect(await errorCode(response)).toBe('MEMBER_DOMAIN_ONLY');
    }

    // --- admin endpoints answer only on the backoffice domain
    expect((await call('/admin/permissions', { host: adminHost, cookie: staffCookie })).status).toBe(200);
    const adminOnMember = await call('/admin/permissions', { host: memberHost, cookie: staffCookie });
    expect(adminOnMember.status).toBe(403);
    expect(await errorCode(adminOnMember)).toBe('ADMIN_DOMAIN_ONLY');
    expect((await call('/admin/permissions', { host: 'localhost:4000', cookie: staffCookie })).status).toBe(403);
    // a member session on the backoffice is no session at all
    expect((await call('/admin/permissions', { host: adminHost, cookie: memberCookie })).status).toBe(401);

    // --- a session only counts on the domain of its role
    const session = async (host: string, cookie: string) => (await (await call('/auth/session', { host, cookie })).json() as { data: { user: unknown } }).data.user;
    expect(await session(memberHost, memberCookie)).not.toBeNull();
    expect(await session(adminHost, staffCookie)).not.toBeNull();
    expect(await session(memberHost, staffCookie)).toBeNull();
    expect(await session(adminHost, memberCookie)).toBeNull();
    expect((await call('/auth/me', { host: memberHost, cookie: staffCookie })).status).toBe(401);

    // --- CSRF and CORS follow the domain: the member site cannot act on the backoffice and vice versa
    const crossSite = await call('/auth/logout', { host: adminHost, method: 'POST', body: {}, cookie: staffCookie, origin: memberOrigin });
    expect(crossSite.status).toBe(403);
    expect(await errorCode(crossSite)).toBe('CSRF_REJECTED');
    const preflight = await app.request('/api/v1/auth/login', { method: 'OPTIONS', headers: { Host: adminHost, Origin: memberOrigin, 'Access-Control-Request-Method': 'POST' } });
    expect(preflight.headers.get('access-control-allow-origin')).toBeNull();
    const ownPreflight = await app.request('/api/v1/auth/login', { method: 'OPTIONS', headers: { Host: adminHost, Origin: adminOrigin, 'Access-Control-Request-Method': 'POST' } });
    expect(ownPreflight.headers.get('access-control-allow-origin')).toBe(adminOrigin);
    expect((await call('/auth/logout', { host: adminHost, method: 'POST', body: {}, cookie: staffCookie, origin: adminOrigin })).status).toBe(200);
    expect((await call('/auth/logout', { host: memberHost, method: 'POST', body: {}, cookie: memberCookie, origin: memberOrigin })).status).toBe(200);
  } finally {
    if (saved.member === undefined) delete process.env.FRONTEND_ORIGIN; else process.env.FRONTEND_ORIGIN = saved.member;
    if (saved.admin === undefined) delete process.env.ADMIN_ORIGIN; else process.env.ADMIN_ORIGIN = saved.admin;
  }
});

run('without ADMIN_ORIGIN the API keeps the single-domain behaviour', async () => {
  const saved = process.env.ADMIN_ORIGIN;
  delete process.env.ADMIN_ORIGIN;
  try {
    const staffLogin = await call('/auth/login', { host: 'localhost:4000', method: 'POST', body: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD } });
    expect(staffLogin.status).toBe(200);
    expect((await call('/admin/permissions', { host: 'localhost:4000', cookie: cookieOf(staffLogin) })).status).toBe(200);
  } finally {
    if (saved !== undefined) process.env.ADMIN_ORIGIN = saved;
  }
});
