import { expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { createApp } from './app';
import { imageDir } from './modules/uploads/routes';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { articles, orders, partnerLeads, paymentAccounts, pointCorrections, pointLedger, supportTickets, userPackages, users, packages, packageQuestions } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');
const json = (method: string, body: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(body) });

run('dashboard, top up, ledger, package purchase, profile, member control and authorization', async () => {
  const db = getDb(), suffix = crypto.randomUUID(); let userId = '', leadId = '', articleId = '', accountId = '', bankAccountId = '';
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  try {
    const adminResponse = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }));
    const admin = adminResponse.headers.get('set-cookie')!.split(';')[0];
    const registered = await app.request('/api/v1/auth/register', json('POST', { name: 'Business Tester', email: `business-${suffix}@example.test`, password: 'TestPassword123!' }));
    expect(registered.status).toBe(201);
    const member = registered.headers.get('set-cookie')!.split(';')[0];
    userId = (await registered.json() as { data: { user: { id: string } } }).data.user.id;
    const plans = (await (await app.request('/api/v1/payment/plans', { headers: { Cookie: member } })).json() as { data: { id: string; totalPoints: number; basePoints: number; bonusPoints: number }[] }).data;
    expect(plans.length).toBeGreaterThanOrEqual(1);
    const plan = plans[0], key = crypto.randomUUID();
    // Admin sets up a static QRIS; members cannot.
    const accountInput = { type: 'qris', label: 'QRIS Uji', qrImageUrl: `/uploads/payment/${crypto.randomUUID()}.png`, accountHolder: 'PT Uji Integrasi', isActive: true, sortOrder: 0 };
    expect((await app.request('/api/v1/admin/payment/accounts', json('POST', accountInput, member))).status).toBe(403);
    expect((await app.request('/api/v1/admin/payment/accounts', json('POST', { ...accountInput, qrImageUrl: null }, admin))).status).toBe(400);
    const accountResponse = await app.request('/api/v1/admin/payment/accounts', json('POST', accountInput, admin));
    expect(accountResponse.status).toBe(201);
    accountId = (await accountResponse.json() as { data: { id: string } }).data.id;
    const activeAccounts = (await (await app.request('/api/v1/payment/accounts', { headers: { Cookie: member } })).json() as { data: { id: string }[] }).data;
    expect(activeAccounts.some(item => item.id === accountId)).toBe(true);
    // Member creates an order with a unique transfer amount; replays are idempotent.
    const created = await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentAccountId: accountId, idempotencyKey: key }, member));
    expect(created.status).toBe(201);
    const order = (await created.json() as { data: { id: string; status: string; uniqueCode: number; transferAmount: number; rupiahAmount: number; paymentDetails: { type: string } } }).data;
    expect(order.status).toBe('pending');
    expect(order.uniqueCode).toBeGreaterThanOrEqual(1);
    expect(order.uniqueCode).toBeLessThanOrEqual(999);
    expect(order.transferAmount).toBe(order.rupiahAmount + order.uniqueCode);
    expect(order.paymentDetails.type).toBe('qris');
    // Bank accounts are not offered to members and cannot be ordered against.
    const bankInput = { type: 'bank', label: 'Bank Uji', accountNumber: '1234567890', accountHolder: 'PT Uji Integrasi', isActive: true, sortOrder: 0 };
    bankAccountId = (await (await app.request('/api/v1/admin/payment/accounts', json('POST', bankInput, admin))).json() as { data: { id: string } }).data.id;
    const offered = (await (await app.request('/api/v1/payment/accounts', { headers: { Cookie: member } })).json() as { data: { id: string }[] }).data;
    expect(offered.some(item => item.id === bankAccountId)).toBe(false);
    expect((await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentAccountId: bankAccountId, idempotencyKey: crypto.randomUUID() }, member))).status).toBe(404);
    const replay = await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentAccountId: accountId, idempotencyKey: key }, member));
    expect((await replay.json() as { data: { id: string } }).data.id).toBe(order.id);
    expect((await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentAccountId: 'other-account', idempotencyKey: key }, member))).status).toBe(409);
    expect((await app.request('/api/v1/admin/business/data', { headers: { Cookie: member } })).status).toBe(403);
    // Member confirms the payment without a receipt; confirming twice is harmless.
    const confirm = (orderId: string, cookie = member) => app.request(`/api/v1/payment/orders/${orderId}/confirm`, json('POST', {}, cookie));
    expect((await confirm(order.id, admin)).status).toBe(404);
    for (let attempt = 0; attempt < 2; attempt++) {
      const confirmed = await confirm(order.id);
      expect(confirmed.status).toBe(200);
      expect((await confirmed.json() as { data: { status: string; hasProof: boolean } }).data).toMatchObject({ status: 'awaiting_review', hasProof: false });
    }
    // Receipts are still accepted by the API; only PNG/JPG/GIF/WEBP.
    const upload = (orderId: string, bytes: Uint8Array) => {
      const form = new FormData(); form.append('file', new File([bytes], 'bukti.png'));
      return app.request(`/api/v1/payment/orders/${orderId}/proof`, { method: 'POST', headers: { Cookie: member, Origin: 'http://localhost:3000' }, body: form });
    };
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect((await upload(order.id, new TextEncoder().encode('<svg></svg>'))).status).toBe(400);
    const proofResponse = await upload(order.id, png);
    expect(proofResponse.status).toBe(200);
    expect((await proofResponse.json() as { data: { status: string; hasProof: boolean } }).data).toMatchObject({ status: 'awaiting_review', hasProof: true });
    expect((await app.request(`/api/v1/payment/orders/${order.id}/proof`, { headers: { Cookie: member } })).status).toBe(200);
    expect((await app.request(`/api/v1/payment/orders/${order.id}/proof`, { headers: { Cookie: admin } })).status).toBe(200);
    // Only admins approve; approving twice in parallel credits once.
    expect((await app.request(`/api/v1/admin/payment/orders/${order.id}/approve`, json('POST', {}, member))).status).toBe(403);
    const [paid, duplicatePayment] = await Promise.all([
      app.request(`/api/v1/admin/payment/orders/${order.id}/approve`, json('POST', {}, admin)),
      app.request(`/api/v1/admin/payment/orders/${order.id}/approve`, json('POST', {}, admin)),
    ]);
    expect((await paid.json() as { data: { status: string; ledgerCredited: boolean } }).data).toMatchObject({ status: 'paid', ledgerCredited: true });
    expect(duplicatePayment.status).toBe(200);
    expect((await app.request(`/api/v1/admin/payment/orders/${order.id}/reject`, json('POST', { note: 'Salah klik' }, admin))).status).toBe(409);
    const afterTopUp = await db.query.users.findFirst({ where: eq(users.id, userId) });
    expect(afterTopUp?.points).toBe(35 + plan.totalPoints);
    const creditRows = await db.select().from(pointLedger).where(eq(pointLedger.referenceId, order.id));
    expect(creditRows.length).toBe(plan.bonusPoints ? 2 : 1);
    // A rejected order keeps its note and no longer accepts receipts.
    const second = (await (await app.request('/api/v1/payment/orders', json('POST', { planId: plan.id, paymentAccountId: accountId, idempotencyKey: crypto.randomUUID() }, member))).json() as { data: { id: string } }).data;
    expect((await app.request(`/api/v1/admin/payment/orders/${second.id}/reject`, json('POST', { note: 'Dana tidak ditemukan di mutasi' }, admin))).status).toBe(200);
    expect((await upload(second.id, png)).status).toBe(409);
    expect((await confirm(second.id)).status).toBe(409);
    expect((await db.query.users.findFirst({ where: eq(users.id, userId) }))?.points).toBe(afterTopUp!.points);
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
    expect(data.orders.length).toBe(2);
    expect(data.ledgers.length).toBeGreaterThanOrEqual(3);
    expect(data.userPackages.length).toBe(1);
    const dashboard = await app.request('/api/v1/admin/business/data', { headers: { Cookie: admin } });
    const adminData = (await dashboard.json() as { data: { users: { id: string }[]; orders: { id: string; status: string }[] } }).data;
    expect(adminData.users.some(user => user.id === userId)).toBe(true);
    expect(adminData.orders.length).toBeGreaterThanOrEqual(1);
    expect(adminData.orders.find(item => item.id === order.id)?.status).toBe('paid');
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
      for (const row of await db.select().from(orders).where(eq(orders.userId, userId))) if (row.proofImage) await unlink(join(imageDir('proofs'), row.proofImage)).catch(() => undefined);
      await db.delete(orders).where(eq(orders.userId, userId));
      await db.delete(supportTickets).where(eq(supportTickets.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
    }
    if (leadId) await db.delete(partnerLeads).where(eq(partnerLeads.id, leadId));
    if (articleId) await db.delete(articles).where(eq(articles.id, articleId));
    if (accountId) await db.delete(paymentAccounts).where(eq(paymentAccounts.id, accountId));
    if (bankAccountId) await db.delete(paymentAccounts).where(eq(paymentAccounts.id, bankAccountId));
    process.env.NODE_ENV = previousEnv;
    await closeRedis(); await closeDatabase();
  }
});
