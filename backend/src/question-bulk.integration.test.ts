import { expect, it } from 'bun:test';
import { eq, inArray } from 'drizzle-orm';
import { createApp } from './app';
import { getDb, closeDatabase } from './db/client';
import { articles, categories, packageQuestions, packages, questions } from './db/schema';
import { closeRedis } from './cache/client';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const origin = 'http://localhost:3000';
const app = createApp(origin);
const json = (method: string, value: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', Origin: origin, ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify(value) });
const data = async <T>(response: Response) => (await response.json() as { data: T }).data;

async function login(email?: string, password?: string) {
  const response = await app.request('/api/v1/auth/login', json('POST', { email, password }));
  expect(response.status).toBe(200);
  return response.headers.get('set-cookie')!.split(';')[0];
}

run('bulk status and delete protect package questions; article images can be uploaded', async () => {
  const admin = await login(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD);
  const member = await login(process.env.SEED_MEMBER_EMAIL, process.env.SEED_MEMBER_PASSWORD);
  const suffix = crypto.randomUUID().slice(0, 8);
  const categoryId = crypto.randomUUID();
  const packageId = crypto.randomUUID();
  let articleId: string | undefined;
  try {
    const db = getDb();
    await db.insert(categories).values({ id: categoryId, name: `Bulk ${suffix}`, slug: `bulk-${suffix}`, available: true, display: {}, subcategories: [] });
    const make = (status: string) => ({ id: crypto.randomUUID(), categoryId, section: 'TWK', body: `Soal ${status} ${crypto.randomUUID()}`, options: [], correctOptionId: 'A', status, version: 1, updatedAt: new Date() });
    const rows = [make('draft'), make('archived'), make('published'), make('approved')];
    const [, , published, packaged] = rows;
    await db.insert(questions).values(rows);
    await db.insert(packages).values({ id: packageId, categoryId, slug: `bulk-${suffix}`, title: 'Paket Bulk', durationMinutes: 10, sections: [] });
    await db.insert(packageQuestions).values({ packageId, questionId: packaged.id, position: 0 });
    const ids = rows.map(row => row.id);
    const statuses = async () => Object.fromEntries((await db.select().from(questions).where(inArray(questions.id, ids))).map(row => [row.id, row.status]));

    expect((await app.request('/api/v1/admin/questions/bulk-status', json('POST', { ids, status: 'draft' }, member))).status).toBe(403);
    expect((await app.request('/api/v1/admin/questions/bulk-delete', json('POST', { ids }, member))).status).toBe(403);
    expect((await app.request('/api/v1/admin/questions/bulk-delete', json('POST', { ids: [] }, admin))).status).toBe(400);

    // Demoting must not touch a question that a package still uses.
    const demoted = await app.request('/api/v1/admin/questions/bulk-status', json('POST', { ids: [published.id, packaged.id], status: 'draft' }, admin));
    expect(demoted.status).toBe(200);
    expect(await data<object>(demoted)).toEqual({ updatedCount: 1, skippedInPackage: 1 });
    expect(await statuses()).toMatchObject({ [published.id]: 'draft', [packaged.id]: 'approved' });
    await app.request('/api/v1/admin/questions/bulk-status', json('POST', { ids: [published.id], status: 'published' }, admin));

    const deleted = await app.request('/api/v1/admin/questions/bulk-delete', json('POST', { ids }, admin));
    expect(deleted.status).toBe(200);
    expect(await data<object>(deleted)).toEqual({ deletedCount: 2, skippedInPackage: 1, skippedStatus: 1 });
    expect(Object.keys(await statuses()).sort()).toEqual([published.id, packaged.id].sort());

    const form = new FormData();
    form.set('file', new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])], 'header.png', { type: 'image/png' }));
    const upload = await app.request('/api/v1/admin/uploads/article-images', { method: 'POST', headers: { Cookie: admin, Origin: origin }, body: form });
    expect(upload.status).toBe(201);
    const { url } = await data<{ url: string }>(upload);
    expect(url).toStartWith('/uploads/articles/');
    expect((await app.request(`/api/v1${url}`)).status).toBe(200);

    const article = { title: 'Artikel Gambar', slug: `artikel-${suffix}`, content: 'Isi artikel.', imageUrl: url };
    const created = await app.request('/api/v1/admin/business/articles', json('POST', article, admin));
    expect(created.status).toBe(201);
    articleId = (await data<{ id: string }>(created)).id;
    const cleared = await app.request(`/api/v1/admin/business/articles/${articleId}`, json('PUT', { ...article, imageUrl: '' }, admin));
    expect(cleared.status).toBe(200);
    expect((await app.request('/api/v1/admin/business/articles', json('POST', { ...article, slug: `x-${suffix}`, imageUrl: 'javascript:alert(1)' }, admin))).status).toBe(400);
  } finally {
    const db = getDb();
    if (articleId) await db.delete(articles).where(eq(articles.id, articleId));
    await db.delete(packageQuestions).where(eq(packageQuestions.packageId, packageId));
    await db.delete(packages).where(eq(packages.id, packageId));
    await db.delete(questions).where(eq(questions.categoryId, categoryId));
    await db.delete(categories).where(eq(categories.id, categoryId));
    await closeRedis(); await closeDatabase();
  }
});
