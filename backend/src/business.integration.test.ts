import { expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { articles, orders, partnerLeads, pointCorrections, pointLedger, supportTickets, userPackages, users, packages, packageQuestions } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');
const json = (method: string, body: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(body) });

run('dashboard, top up, ledger, package purchase, profile, member control and authorization', async () => {
  const db = getDb(), suffix = crypto.randomUUID(); let userId = '', leadId = '', articleId = '';
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  try {
    const adminResponse = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }));
    expect((await app.request('/api/v1/payment/webhook', json('POST', {}))).status).toBe(503);
    const admin = adminResponse.headers.get('set-cookie')!.split(';')[0];
    const registered = await app.request('/api/v1/auth/register', json('POST', { name: 'Business Tester', email: `business-${suffix}@example.test`, password: 'TestPassword123!' }));
    expect(registered.status).toBe(201);
    const member = registered.headers.get('set-cookie')!.split(';')[0];
    userId = (await registered.json() as { data: { user: { id: string } } }).data.user.id;
    const plans = (await (await app.request('/api/v1/payment/plans', { headers: { Cookie: member } })).json() as { data: { id: string; totalPoints: number; basePoints: number; bonusPoints: number }[] }).data;
    expect(plans.length).toBeGreaterThanOrEqual(1);
    const plan = plans[0], key = crypto.randomUUID();
    process.env.NODE_ENV = 'production';
    expect((await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentMethod: 'qris', idempotencyKey: crypto.randomUUID() }, member))).status).toBe(503);
    process.env.NODE_ENV = 'development';
    const created = await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentMethod: 'qris', idempotencyKey: key }, member));
    expect(created.status).toBe(201);
    const order = (await created.json() as { data: { id: string; status: string; isSimulation: boolean } }).data;
    expect(order.status).toBe('pending');
    expect(order.isSimulation).toBe(true);
    const replay = await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentMethod: 'qris', idempotencyKey: key }, member));
    expect((await replay.json() as { data: { id: string } }).data.id).toBe(order.id);
    expect((await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentMethod: 'ovo', idempotencyKey: key }, member))).status).toBe(409);
    expect((await app.request('/api/v1/admin/business/data', { headers: { Cookie: member } })).status).toBe(403);
    process.env.NODE_ENV = 'production';
    expect((await app.request(`/api/v1/payment/orders/${order.id}/simulate`, json('POST', { status: 'paid' }, member))).status).toBe(404);
    process.env.NODE_ENV = 'development';
    expect((await app.request(`/api/v1/payment/orders/${order.id}/simulate`, json('POST', { status: 'paid' }, admin))).status).toBe(404);
    const [paid, duplicatePayment] = await Promise.all([
      app.request(`/api/v1/payment/orders/${order.id}/simulate`, json('POST', { status: 'paid' }, member)),
      app.request(`/api/v1/payment/orders/${order.id}/simulate`, json('POST', { status: 'paid' }, member)),
    ]);
    expect((await paid.json() as { data: { status: string; ledgerCredited: boolean } }).data).toMatchObject({ status: 'paid', ledgerCredited: true });
    expect(duplicatePayment.status).toBe(200);
    const afterTopUp = await db.query.users.findFirst({ where: eq(users.id, userId) });
    expect(afterTopUp?.points).toBe(35 + plan.totalPoints);
    const creditRows = await db.select().from(pointLedger).where(eq(pointLedger.referenceId, order.id));
    expect(creditRows.length).toBe(plan.bonusPoints ? 2 : 1);
    const catalog = (await (await app.request('/api/v1/packages')).json() as { data: { id: string; pointsCost: number; questionIds: string[] }[] }).data;
    const tooExpensive = catalog.find(item => item.pointsCost > afterTopUp!.points);
    if (tooExpensive) expect((await app.request(`/api/v1/exam/packages/${tooExpensive.id}/purchase`, json('POST', {}, member))).status).toBe(403);
    const pkg = catalog.find(item => item.pointsCost > 0 && item.pointsCost <= afterTopUp!.points && item.questionIds.length > 0)!;
    expect(pkg).toBeDefined();
    expect((await app.request(`/api/v1/exam/packages/${pkg.id}/purchase`, json('POST', {}, member))).status).toBe(201);
    expect((await app.request(`/api/v1/exam/packages/${pkg.id}/purchase`, json('POST', {}, member))).status).toBe(200);
    const afterPurchase = await db.query.users.findFirst({ where: eq(users.id, userId) });
    expect(afterPurchase?.points).toBe(35 + plan.totalPoints - pkg.pointsCost);
    const correction = { userId, pointsDelta: -5, reason: 'Koreksi audit integrasi', reference: `TEST-${suffix}` };
    expect((await app.request('/api/v1/admin/business/corrections', json('POST', { ...correction, pointsDelta: -100000 }, admin))).status).toBe(409);
    expect((await app.request('/api/v1/admin/business/corrections', json('POST', correction, member))).status).toBe(403);
    expect((await app.request('/api/v1/admin/business/corrections', json('POST', correction, admin))).status).toBe(201);
    expect((await app.request('/api/v1/admin/business/corrections', json('POST', correction, admin))).status).toBe(200);
    expect((await app.request('/api/v1/admin/business/corrections', json('POST', { ...correction, pointsDelta: -6 }, admin))).status).toBe(409);
    expect((await db.query.users.findFirst({ where: eq(users.id, userId) }))?.points).toBe(afterPurchase!.points - 5);
    const profile = await app.request('/api/v1/member/profile', json('PUT', { name: 'Business Updated', phone: '0812345678' }, member));
    expect((await profile.json() as { data: { name: string } }).data.name).toBe('Business Updated');
    const memberData = await app.request('/api/v1/member/data', { headers: { Cookie: member } });
    const data = (await memberData.json() as { data: { orders: unknown[]; ledgers: unknown[]; userPackages: unknown[] } }).data;
    expect(data.orders.length).toBe(1);
    expect(data.ledgers.length).toBeGreaterThanOrEqual(3);
    expect(data.userPackages.length).toBe(1);
    const dashboard = await app.request('/api/v1/admin/business/data', { headers: { Cookie: admin } });
    const adminData = (await dashboard.json() as { data: { users: { id: string }[]; orders: { id: string; status: string; isSimulation: boolean }[] } }).data;
    expect(adminData.users.some(user => user.id === userId)).toBe(true);
    expect(adminData.orders.length).toBeGreaterThanOrEqual(1);
    expect(adminData.orders.find(item => item.id === order.id)?.isSimulation).toBe(true);
    const articleInput = { title: 'Artikel Uji Integrasi', slug: `artikel-${suffix}`, summary: 'Ringkasan', content: 'Konten lengkap.', category: 'Tips', readTimeMinutes: 5, author: 'Tim Akademik', tags: ['Uji'], metaTitle: 'Artikel Uji', metaDescription: 'Ringkasan', imageUrl: 'https://example.test/image.jpg' };
    const articleResponse = await app.request('/api/v1/admin/business/articles', json('POST', articleInput, admin));
    expect(articleResponse.status).toBe(201);
    articleId = (await articleResponse.json() as { data: { id: string } }).data.id;
    expect((await app.request(`/api/v1/admin/business/articles/${articleId}`, json('PUT', { ...articleInput, title: 'Artikel Diperbarui' }, admin))).status).toBe(200);
    expect((await app.request('/api/v1/articles')).status).toBe(200);
    expect((await app.request('/api/v1/member/leaderboard', { headers: { Cookie: member } })).status).toBe(200);
    const ticket = await app.request('/api/v1/member/tickets', json('POST', { subject: 'Kendala ujian integrasi', message: 'Contoh laporan untuk pengujian integrasi.' }, member));
    expect(ticket.status).toBe(201);
    const lead = await app.request('/api/v1/leads', json('POST', { institutionName: 'Sekolah Integrasi', contactPerson: 'Penguji', email: `lead-${suffix}@example.test`, institutionType: 'sekolah', estimatedStudents: 50 }, member));
    expect(lead.status).toBe(201); leadId = (await lead.json() as { data: { id: string } }).data.id;
    expect((await app.request(`/api/v1/admin/business/leads/${leadId}/status`, json('PUT', { status: 'proses' }, admin))).status).toBe(200);
    expect((await app.request(`/api/v1/admin/business/members/${userId}/status`, json('PUT', { status: 'suspended' }, admin))).status).toBe(200);
    expect((await app.request('/api/v1/member/data', { headers: { Cookie: member } })).status).toBe(401);
    expect((await app.request(`/api/v1/admin/business/members/${userId}/status`, json('PUT', { status: 'active' }, admin))).status).toBe(200);
    const counts = await db.select().from(packages);
    const links = await db.select().from(packageQuestions);
    expect(counts.every(pkg => pkg.totalQuestions === links.filter(link => link.packageId === pkg.id).length)).toBe(true);
  } finally {
    if (userId) {
      await db.delete(pointCorrections).where(eq(pointCorrections.userId, userId));
      await db.delete(pointLedger).where(eq(pointLedger.userId, userId));
      await db.delete(userPackages).where(eq(userPackages.userId, userId));
      await db.delete(orders).where(eq(orders.userId, userId));
      await db.delete(supportTickets).where(eq(supportTickets.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
    }
    if (leadId) await db.delete(partnerLeads).where(eq(partnerLeads.id, leadId));
    if (articleId) await db.delete(articles).where(eq(articles.id, articleId));
    process.env.NODE_ENV = previousEnv;
    await closeRedis(); await closeDatabase();
  }
});
