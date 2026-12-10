import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { articles, attempts, orders, packages, partnerLeads, pointCorrections, pointLedger, questions, supportTickets, topUpPlans, userPackages, users } from '../../db/schema';
import { withLock } from '../../cache/lock';
import { requireAuth, requirePermission, publicUser, type AuthEnv } from '../auth/middleware';
import { listOrders, settleOrder } from '../payment/routes';
import { hasPermission, permissionsFor } from '../auth/permissions';
import { loadEnv } from '../../config/env';
import { allowRateAttempt } from '../auth/rate-limit';

const validate = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => !result.success ? c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request' } }, 400) : undefined);
const articleInput = z.object({ title: z.string().trim().min(3).max(255), slug: z.string().regex(/^[a-z0-9-]{3,255}$/), summary: z.string().max(5000).default(''), content: z.string().min(1), category: z.string().max(128).default(''), readTimeMinutes: z.number().int().min(1).max(120).default(5), author: z.string().max(255).default(''), tags: z.array(z.string()).default([]), metaTitle: z.string().max(255).default(''), metaDescription: z.string().max(5000).default(''), imageUrl: z.url().max(2000).optional(), publishedAt: z.string().nullable().optional() });
const articleOutput = (row: typeof articles.$inferSelect) => ({ ...row, summary: row.summary || '', category: row.category || '', readTimeMinutes: row.readTimeMinutes || 5, author: row.author || '', tags: row.tags || [], metaTitle: row.metaTitle || '', metaDescription: row.metaDescription || '', imageUrl: row.imageUrl || '', publishedAt: row.publishedAt?.toISOString().slice(0, 10) || '' });
const ledgerOutput = (row: typeof pointLedger.$inferSelect, userName: string) => ({ ...row, userName, createdAt: row.createdAt.toISOString() });
const correctionOutput = (row: typeof pointCorrections.$inferSelect, userName: string, requestedBy: string, approvedBy?: string) => ({ ...row, userName, requestedBy, approvedBy, requestedAt: row.requestedAt.toISOString(), approvedAt: row.approvedAt?.toISOString() });
const ticketOutput = (row: typeof supportTickets.$inferSelect, userName: string, userEmail: string) => ({ ...row, userName, userEmail, createdAt: row.createdAt.toISOString() });

export const publicBusinessRoutes = new Hono();
publicBusinessRoutes.get('/articles', async c => c.json({ data: (await getDb().select().from(articles).where(sql`${articles.publishedAt} is not null`).orderBy(sql`${articles.publishedAt} desc`)).map(articleOutput) }));
publicBusinessRoutes.get('/top-up-plans', async c => c.json({ data: (await getDb().select().from(topUpPlans)).map(plan => ({ ...plan, totalPoints: plan.basePoints + plan.bonusPoints })) }));
publicBusinessRoutes.post('/leads', validate(z.object({ institutionName: z.string().trim().min(2).max(255), contactPerson: z.string().trim().min(2).max(255), email: z.email().max(255), phone: z.string().max(32).optional(), institutionType: z.enum(['bimbel', 'sekolah', 'universitas', 'perusahaan', 'instansi']), estimatedStudents: z.number().int().min(1).optional(), message: z.string().max(10000).optional() })), async c => {
  const input = c.req.valid('json'), now = new Date(), id = crypto.randomUUID();
  if (!await allowRateAttempt('lead', input.email, 5, 100)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many requests' } }, 429);
  await getDb().insert(partnerLeads).values({ ...input, id, status: 'baru', createdAt: now });
  return c.json({ data: { ...input, id, status: 'baru', createdAt: now.toISOString() } }, 201);
});

export const memberBusinessRoutes = new Hono<AuthEnv>();
memberBusinessRoutes.use('*', requireAuth);
memberBusinessRoutes.get('/data', async c => {
  const db = getDb(), userId = c.get('authUser').id;
  const [ledger, owned, exams, tickets] = await Promise.all([
    db.select().from(pointLedger).where(eq(pointLedger.userId, userId)).orderBy(sql`${pointLedger.createdAt} desc`),
    db.select().from(userPackages).where(eq(userPackages.userId, userId)),
    db.select().from(attempts).where(eq(attempts.userId, userId)).orderBy(sql`${attempts.startedAt} desc`),
    db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(sql`${supportTickets.createdAt} desc`),
  ]);
  return c.json({ data: { orders: await listOrders(userId), ledgers: ledger.map(row => ledgerOutput(row, c.get('authUser').name)), userPackages: owned.map(row => ({ ...row, purchasedAt: row.purchasedAt.toISOString(), expiresAt: row.expiresAt.toISOString() })), attempts: exams.map(row => ({ id: row.id, userId: row.userId, packageId: row.packageId, userPackageId: row.userPackageId, mode: row.mode, status: row.status, startedAt: row.startedAt.toISOString(), deadlineTimestamp: row.deadlineAt?.getTime() || 0, completedAt: row.completedAt?.toISOString(), timeSpentSeconds: row.timeSpentSeconds, answers: row.answers, flaggedQuestionIds: row.flaggedQuestionIds, totalScore: row.totalScore, maxScore: row.maxScore, ...(row.status === 'completed' ? row.result as object : {}) })), tickets: tickets.map(row => ticketOutput(row, c.get('authUser').name, c.get('authUser').email)) } });
});
memberBusinessRoutes.put('/profile', validate(z.object({ name: z.string().trim().min(2).max(255), phone: z.string().max(32).nullable().optional() })), async c => {
  await getDb().update(users).set(c.req.valid('json')).where(eq(users.id, c.get('authUser').id));
  const user = await getDb().query.users.findFirst({ where: eq(users.id, c.get('authUser').id) });
  return c.json({ data: publicUser(user!) });
});
memberBusinessRoutes.post('/tickets', validate(z.object({ subject: z.string().trim().min(3).max(255), message: z.string().trim().min(5).max(20000) })), async c => {
  const input = c.req.valid('json'), now = new Date(), id = crypto.randomUUID();
  if (!await allowRateAttempt('ticket', c.get('authUser').id, 10, 200)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many requests' } }, 429);
  await getDb().insert(supportTickets).values({ id, userId: c.get('authUser').id, userName: c.get('authUser').name, userEmail: c.get('authUser').email, ticketNumber: `TCK-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${id.slice(0, 8).toUpperCase()}`, subject: input.subject, message: input.message, priority: 'sedang', status: 'open', createdAt: now });
  return c.json({ data: { id } }, 201);
});
memberBusinessRoutes.get('/leaderboard', async c => {
  const db = getDb();
  const rows = await db.select({ attempt: attempts, userName: users.name, userEmail: users.email, packageTitle: packages.title }).from(attempts).innerJoin(users, eq(attempts.userId, users.id)).innerJoin(packages, eq(attempts.packageId, packages.id)).where(and(eq(attempts.status, 'completed'), eq(attempts.mode, 'exam'))).orderBy(sql`${attempts.totalScore} desc`, sql`${attempts.timeSpentSeconds} asc`).limit(50);
  return c.json({ data: rows.filter(row => !row.userEmail.endsWith('@local.invalid')).map((row, index) => ({ rank: index + 1, name: row.userName, package: row.packageTitle, score: row.attempt.totalScore, time: `${Math.floor(row.attempt.timeSpentSeconds / 60)} Menit`, userId: row.attempt.userId })) });
});

export const adminBusinessRoutes = new Hono<AuthEnv>();
adminBusinessRoutes.use('*', requireAuth);
adminBusinessRoutes.get('/data', async c => {
  const role = c.get('authUser').role;
  if (role === 'member') return c.json({ error: { code: 'FORBIDDEN', message: 'Admin role required' } }, 403);
  const can = (permission: Parameters<typeof hasPermission>[1]) => hasPermission(role, permission);
  const db = getDb();
  const [people, ledger, owned, exams, allArticles, leads, tickets, corrections, questionRows] = await Promise.all([
    db.select().from(users), db.select().from(pointLedger).orderBy(sql`${pointLedger.createdAt} desc`), db.select().from(userPackages),
    db.select().from(attempts).orderBy(sql`${attempts.startedAt} desc`), db.select().from(articles), db.select().from(partnerLeads),
    db.select().from(supportTickets), db.select().from(pointCorrections), db.select({ id: questions.id, status: questions.status }).from(questions),
  ]);
  const peopleById = new Map(people.map(row => [row.id, row]));
  return c.json({ data: { users: can('members:read') ? people.map(publicUser) : [], orders: can('orders:read') ? await listOrders() : [], ledgers: can('orders:read') ? ledger.map(row => ledgerOutput(row, peopleById.get(row.userId)?.name || 'Member')) : [], userPackages: can('members:read') ? owned.map(row => ({ ...row, purchasedAt: row.purchasedAt.toISOString(), expiresAt: row.expiresAt.toISOString() })) : [], attempts: can('members:read') ? exams.map(row => ({ id: row.id, userId: row.userId, packageId: row.packageId, mode: row.mode, status: row.status, startedAt: row.startedAt.toISOString(), completedAt: row.completedAt?.toISOString(), totalScore: row.totalScore, maxScore: row.maxScore, ...(row.status === 'completed' ? row.result as object : {}) })) : [], articles: can('articles:write') ? allArticles.map(articleOutput) : [], leads: can('members:read') ? leads.map(row => ({ ...row, createdAt: row.createdAt.toISOString() })) : [], tickets: can('tickets:write') ? tickets.map(row => ticketOutput(row, row.userId ? peopleById.get(row.userId)?.name || row.userName : row.userName, row.userId ? peopleById.get(row.userId)?.email || row.userEmail : row.userEmail)) : [], pointCorrections: can('orders:read') ? corrections.map(row => correctionOutput(row, peopleById.get(row.userId)?.name || 'Member', peopleById.get(row.requestedBy)?.name || 'Admin', row.approvedBy ? peopleById.get(row.approvedBy)?.name : undefined)) : [], verifiedQuestionCount: can('questions:read') ? questionRows.filter(row => ['approved', 'published'].includes(row.status)).length : 0, signupBonusPoints: loadEnv().SIGNUP_BONUS_POINTS } });
});
adminBusinessRoutes.put('/members/:id/status', requirePermission('members:write'), validate(z.object({ status: z.enum(['active', 'suspended']) })), async c => {
  const id = c.req.param('id'); const user = await getDb().query.users.findFirst({ where: eq(users.id, id) });
  if (!user || user.role !== 'member') return c.json({ error: { code: 'NOT_FOUND', message: 'Member not found' } }, 404);
  await getDb().update(users).set({ status: c.req.valid('json').status }).where(eq(users.id, id));
  return c.json({ data: publicUser({ ...user, status: c.req.valid('json').status }) });
});
adminBusinessRoutes.post('/orders/:id/simulate', requirePermission('orders:write'), validate(z.object({ status: z.enum(['paid', 'failed', 'expired']) })), async c => {
  if (loadEnv().NODE_ENV !== 'development') return c.json({ error: { code: 'NOT_AVAILABLE', message: 'Simulation is development only' } }, 404);
  const original = await getDb().query.orders.findFirst({ where: eq(orders.id, c.req.param('id')) });
  if (!original?.isSimulation) return c.json({ error: { code: 'NOT_AVAILABLE', message: 'Order is not a simulation' } }, 403);
  const row = await settleOrder(c.req.param('id'), c.req.valid('json').status);
  return row ? c.json({ data: { status: row.status, ledgerCredited: row.ledgerCredited } }) : c.json({ error: { code: 'NOT_FOUND', message: 'Order not found' } }, 404);
});
adminBusinessRoutes.post('/corrections', requirePermission('orders:write'), validate(z.object({ userId: z.string(), pointsDelta: z.number().int().refine(value => value !== 0), reason: z.string().trim().min(5), reference: z.string().trim().min(3).max(255) })), async c => {
  const input = c.req.valid('json'), db = getDb(), adminId = c.get('authUser').id;
  return withLock(`wallet:${input.userId}`, async () => {
    const existing = await db.query.pointCorrections.findFirst({ where: and(eq(pointCorrections.userId, input.userId), eq(pointCorrections.reference, input.reference)) });
    if (existing) return existing.pointsDelta === input.pointsDelta && existing.reason === input.reason
      ? c.json({ data: { id: existing.id, status: existing.status, replayed: true } })
      : c.json({ error: { code: 'IDEMPOTENCY_CONFLICT', message: 'Reference already used with different values' } }, 409);
    const member = await db.query.users.findFirst({ where: eq(users.id, input.userId) });
    if (!member || member.role !== 'member') return c.json({ error: { code: 'NOT_FOUND', message: 'Member not found' } }, 404);
    if (member.points + input.pointsDelta < 0) return c.json({ error: { code: 'INSUFFICIENT_POINTS', message: 'Balance cannot be negative' } }, 409);
    const id = crypto.randomUUID(), now = new Date(), balance = member.points + input.pointsDelta;
    await db.transaction(async tx => {
      await tx.insert(pointCorrections).values({ id, userId: member.id, pointsDelta: input.pointsDelta, reason: input.reason, reference: input.reference, status: 'approved', requestedBy: adminId, requestedAt: now, approvedBy: adminId, approvedAt: now });
      await tx.update(users).set({ points: balance }).where(eq(users.id, member.id));
      await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: member.id, type: 'admin_correction', pointsDelta: input.pointsDelta, balanceAfter: balance, referenceId: id, description: `Koreksi audit: ${input.reason}`, createdAt: now, performedBy: c.get('authUser').name });
    });
    return c.json({ data: { id, status: 'approved', replayed: false } }, 201);
  });
});
adminBusinessRoutes.post('/articles', requirePermission('articles:write'), validate(articleInput), async c => {
  const input = c.req.valid('json'), id = crypto.randomUUID();
  await getDb().insert(articles).values({ ...input, id, publishedAt: input.publishedAt ? new Date(input.publishedAt) : new Date() });
  return c.json({ data: articleOutput((await getDb().query.articles.findFirst({ where: eq(articles.id, id) }))!) }, 201);
});
adminBusinessRoutes.put('/articles/:id', requirePermission('articles:write'), validate(articleInput), async c => {
  const id = c.req.param('id'); if (!await getDb().query.articles.findFirst({ where: eq(articles.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Article not found' } }, 404);
  const input = c.req.valid('json');
  await getDb().update(articles).set({ ...input, publishedAt: input.publishedAt ? new Date(input.publishedAt) : new Date() }).where(eq(articles.id, id));
  return c.json({ data: articleOutput((await getDb().query.articles.findFirst({ where: eq(articles.id, id) }))!) });
});
adminBusinessRoutes.put('/leads/:id/status', requirePermission('members:write'), validate(z.object({ status: z.enum(['baru', 'dihubungi', 'proses', 'selesai']) })), async c => {
  await getDb().update(partnerLeads).set({ status: c.req.valid('json').status }).where(eq(partnerLeads.id, c.req.param('id')));
  return c.json({ data: { success: true } });
});
adminBusinessRoutes.get('/permissions', async c => c.json({ data: { permissions: permissionsFor(c.get('authUser').role) } }));
