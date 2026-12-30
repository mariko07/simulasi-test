// Manual payment: the member pays a static QRIS code set up by the admin, including a unique code in the
// amount, then confirms. A finance admin matches the amount with the account mutation and approves the
// order, which credits the points.
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, asc, eq, inArray, lt, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { orders, paymentAccounts, pointLedger, topUpPlans, users } from '../../db/schema';
import { withLock } from '../../cache/lock';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { hasPermission } from '../auth/permissions';
import { allowRateAttempt } from '../auth/rate-limit';
import { imageDir, imageResponse, receiveImage } from '../uploads/routes';

export const paymentRoutes = new Hono<AuthEnv>();
paymentRoutes.use('*', requireAuth);
export const adminPaymentRoutes = new Hono<AuthEnv>();
adminPaymentRoutes.use('*', requireAuth);

const ORDER_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_OPEN_ORDERS = 3;
// Orders the member can still pay for or that wait for an admin.
const OPEN_STATUSES = ['pending', 'awaiting_review'];

export type PaymentDetails = { accountId: string; type: 'bank' | 'qris'; label: string; accountNumber: string | null; accountHolder: string; qrImageUrl: string | null };
type OrderRow = typeof orders.$inferSelect;

const validate = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: z.flattenError(result.error) } }, 400);
});
const error = (code: string, message: string) => ({ error: { code, message } });

const orderOutput = (row: OrderRow, plan: typeof topUpPlans.$inferSelect, user: typeof users.$inferSelect) => ({
  id: row.id, orderNumber: row.orderNumber, userId: row.userId, userName: user.name, userEmail: user.email,
  topUpPlanId: plan.id, planName: `${plan.name} (${plan.basePoints + plan.bonusPoints} Poin)`,
  rupiahAmount: row.rupiahAmount, uniqueCode: row.uniqueCode, transferAmount: row.rupiahAmount + row.uniqueCode,
  basePoints: row.basePoints, bonusPoints: row.bonusPoints, totalPoints: row.basePoints + row.bonusPoints,
  paymentMethod: row.paymentMethod, paymentDetails: (row.paymentDetails ?? null) as PaymentDetails | null,
  status: row.status, isSimulation: row.isSimulation, hasProof: !!row.proofImage, proofUploadedAt: row.proofUploadedAt?.toISOString(),
  expiresAt: row.expiresAt?.toISOString(), reviewedAt: row.reviewedAt?.toISOString(), reviewNote: row.reviewNote,
  createdAt: row.createdAt.toISOString(), paidAt: row.paidAt?.toISOString(), ledgerCredited: row.ledgerCredited,
});

async function queryOrders(where?: SQL) {
  const query = getDb().select({ order: orders, plan: topUpPlans, user: users }).from(orders)
    .innerJoin(topUpPlans, eq(orders.topUpPlanId, topUpPlans.id)).innerJoin(users, eq(orders.userId, users.id)).$dynamic();
  const rows = await (where ? query.where(where) : query).orderBy(sql`${orders.createdAt} desc`);
  return rows.map(({ order, plan, user }) => orderOutput(order, plan, user));
}
export const listOrders = (userId?: string) => queryOrders(userId ? eq(orders.userId, userId) : undefined);
const findOrderOutput = async (id: string) => (await queryOrders(eq(orders.id, id)))[0];

const accountOutput = (row: typeof paymentAccounts.$inferSelect) => ({ ...row, createdAt: row.createdAt.toISOString() });
const accountsQuery = () => getDb().select().from(paymentAccounts).orderBy(asc(paymentAccounts.sortOrder), asc(paymentAccounts.createdAt));

// Picks a 1-999 code that no other open order of the same price uses, so each transfer amount is unique.
async function pickUniqueCode(rupiahAmount: number) {
  const taken = new Set((await getDb().select({ code: orders.uniqueCode }).from(orders)
    .where(and(eq(orders.rupiahAmount, rupiahAmount), inArray(orders.status, OPEN_STATUSES)))).map(row => row.code));
  const free = Array.from({ length: 999 }, (_, index) => index + 1).filter(code => !taken.has(code));
  return free.length ? free[Math.floor(Math.random() * free.length)] : null;
}

// --- Member ---

paymentRoutes.get('/plans', async c => c.json({ data: (await getDb().select().from(topUpPlans).orderBy(asc(topUpPlans.rupiahPrice))).map(plan => ({ ...plan, totalPoints: plan.basePoints + plan.bonusPoints })) }));
// Members pay by static QRIS only.
const usableAccount = and(eq(paymentAccounts.isActive, true), eq(paymentAccounts.type, 'qris'));
paymentRoutes.get('/accounts', async c => c.json({ data: (await accountsQuery().where(usableAccount)).map(accountOutput) }));
paymentRoutes.get('/orders', async c => c.json({ data: await listOrders(c.get('authUser').id) }));

const orderInput = z.object({ planId: z.string().min(1), paymentAccountId: z.string().min(1), idempotencyKey: z.uuid() });
paymentRoutes.post('/orders', validate(orderInput), async c => {
  const input = c.req.valid('json'); const user = c.get('authUser'); const db = getDb();
  if (user.email.endsWith('@local.invalid')) return c.json(error('ACCOUNT_REQUIRED', 'Register an account before purchasing points'), 403);
  return withLock(`order:${user.id}`, async () => {
    const existing = await db.query.orders.findFirst({ where: eq(orders.idempotencyKey, input.idempotencyKey) });
    if (existing) {
      const sameRequest = existing.userId === user.id && existing.topUpPlanId === input.planId && (existing.paymentDetails as PaymentDetails | null)?.accountId === input.paymentAccountId;
      return sameRequest ? c.json({ data: await findOrderOutput(existing.id) }) : c.json(error('IDEMPOTENCY_CONFLICT', 'Idempotency key already used'), 409);
    }
    const plan = await db.query.topUpPlans.findFirst({ where: eq(topUpPlans.id, input.planId) });
    if (!plan) return c.json(error('NOT_FOUND', 'Top up plan not found'), 404);
    const account = await db.query.paymentAccounts.findFirst({ where: and(eq(paymentAccounts.id, input.paymentAccountId), usableAccount) });
    if (!account) return c.json(error('NOT_FOUND', 'Payment method not available'), 404);
    const [{ open }] = await db.select({ open: sql<number>`count(*)` }).from(orders).where(and(eq(orders.userId, user.id), inArray(orders.status, OPEN_STATUSES)));
    if (Number(open) >= MAX_OPEN_ORDERS) return c.json(error('TOO_MANY_OPEN_ORDERS', `Finish or wait for your ${MAX_OPEN_ORDERS} open orders before creating another`), 409);
    // A lock per price keeps two members from getting the same code at the same moment.
    return withLock(`order-code:${plan.rupiahPrice}`, async () => {
      const uniqueCode = await pickUniqueCode(plan.rupiahPrice);
      if (uniqueCode === null) return c.json(error('RESOURCE_BUSY', 'Too many open orders for this plan, try again later'), 503);
      const now = new Date(), id = crypto.randomUUID();
      const paymentDetails: PaymentDetails = { accountId: account.id, type: account.type, label: account.label, accountNumber: account.accountNumber, accountHolder: account.accountHolder, qrImageUrl: account.qrImageUrl };
      await db.insert(orders).values({
        id, orderNumber: `ORD-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${id.slice(0, 8).toUpperCase()}`, userId: user.id, topUpPlanId: plan.id,
        rupiahAmount: plan.rupiahPrice, uniqueCode, basePoints: plan.basePoints, bonusPoints: plan.bonusPoints,
        paymentMethod: account.type === 'bank' ? 'bank_transfer' : 'qris', paymentDetails, status: 'pending',
        idempotencyKey: input.idempotencyKey, createdAt: now, expiresAt: new Date(now.getTime() + ORDER_TTL_MS),
      });
      return c.json({ data: await findOrderOutput(id) }, 201);
    });
  });
});

// The member says they have paid; no receipt is needed. The order then waits for an admin and no longer expires.
paymentRoutes.post('/orders/:id/confirm', async c => {
  const user = c.get('authUser'); const db = getDb(); const id = c.req.param('id');
  const mine = and(eq(orders.id, id), eq(orders.userId, user.id));
  const row = await db.query.orders.findFirst({ where: mine });
  if (!row) return c.json(error('NOT_FOUND', 'Order not found'), 404);
  if (row.status === 'pending' && row.expiresAt && row.expiresAt < new Date()) return c.json(error('ORDER_EXPIRED', 'This order has expired, create a new one'), 409);
  await db.update(orders).set({ status: 'awaiting_review' }).where(and(mine, eq(orders.status, 'pending')));
  // Confirming twice is harmless; an order that was closed meanwhile is not reopened.
  if ((await db.query.orders.findFirst({ where: mine }))?.status !== 'awaiting_review') return c.json(error('ORDER_CLOSED', 'This order can no longer be confirmed'), 409);
  return c.json({ data: await findOrderOutput(id) });
});

paymentRoutes.post('/orders/:id/proof', async c => {
  const user = c.get('authUser'); const db = getDb(); const id = c.req.param('id');
  if (!await allowRateAttempt('proof-upload', user.id, 20, 500)) return c.json(error('RATE_LIMITED', 'Too many uploads'), 429);
  const row = await db.query.orders.findFirst({ where: and(eq(orders.id, id), eq(orders.userId, user.id)) });
  if (!row) return c.json(error('NOT_FOUND', 'Order not found'), 404);
  if (!OPEN_STATUSES.includes(row.status)) return c.json(error('ORDER_CLOSED', 'This order no longer accepts a receipt'), 409);
  if (row.status === 'pending' && row.expiresAt && row.expiresAt < new Date()) return c.json(error('ORDER_EXPIRED', 'This order has expired, create a new one'), 409);
  const saved = await receiveImage(c, 'proofs');
  if (saved instanceof Response) return saved;
  const [result] = await db.update(orders).set({ proofImage: saved.name, proofUploadedAt: new Date(), status: 'awaiting_review' })
    .where(and(eq(orders.id, id), inArray(orders.status, OPEN_STATUSES)));
  if (!result.affectedRows) {
    // An admin closed the order while the file was uploading.
    await unlink(join(imageDir('proofs'), saved.name)).catch(() => undefined);
    return c.json(error('ORDER_CLOSED', 'This order no longer accepts a receipt'), 409);
  }
  if (row.proofImage) await unlink(join(imageDir('proofs'), row.proofImage)).catch(() => undefined);
  return c.json({ data: await findOrderOutput(id) });
});

// Receipts are private: only the buyer and admins who can read orders may see them.
paymentRoutes.get('/orders/:id/proof', async c => {
  const user = c.get('authUser');
  const row = await getDb().query.orders.findFirst({ where: eq(orders.id, c.req.param('id')) });
  const allowed = row && (row.userId === user.id || hasPermission(user.role, 'orders:read'));
  const response = allowed && row.proofImage ? await imageResponse('proofs', row.proofImage, 'private, max-age=3600') : null;
  return response ?? c.json(error('NOT_FOUND', 'Receipt not found'), 404);
});

// --- Settlement ---

type Review = { by: string; note?: string };
export async function settleOrder(orderId: string, status: 'paid' | 'rejected' | 'expired', review?: Review) {
  const db = getDb();
  const initial = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!initial) return null;
  return withLock(`wallet:${initial.userId}`, async () => {
    const row = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
    if (!row) return null;
    if (row.ledgerCredited || row.status === 'paid') return row;
    const reviewed = review ? { reviewedBy: review.by, reviewedAt: new Date(), reviewNote: review.note || null } : {};
    if (status !== 'paid') { await db.update(orders).set({ status, ...reviewed }).where(eq(orders.id, orderId)); return (await db.query.orders.findFirst({ where: eq(orders.id, orderId) }))!; }
    await db.transaction(async tx => {
      const user = await tx.query.users.findFirst({ where: eq(users.id, row.userId) });
      if (!user) throw new Error('Order user missing');
      const balance = user.points + row.basePoints + row.bonusPoints;
      await tx.update(users).set({ points: balance }).where(eq(users.id, row.userId));
      await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: row.userId, type: 'topup', pointsDelta: row.basePoints, balanceAfter: user.points + row.basePoints, referenceId: row.id, description: `Top up ${row.orderNumber}`, createdAt: new Date(), performedBy: review?.by ?? 'payment' });
      if (row.bonusPoints) await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: row.userId, type: 'bonus', pointsDelta: row.bonusPoints, balanceAfter: balance, referenceId: row.id, description: `Bonus ${row.orderNumber}`, createdAt: new Date(), performedBy: review?.by ?? 'payment' });
      await tx.update(orders).set({ status: 'paid', paidAt: new Date(), ledgerCredited: true, ...reviewed }).where(and(eq(orders.id, orderId), eq(orders.ledgerCredited, false)));
    });
    return (await db.query.orders.findFirst({ where: eq(orders.id, orderId) }))!;
  });
}

// Unconfirmed orders expire after ORDER_TTL_MS, which frees their unique code.
// Confirmed orders wait for the admin and never expire on their own.
export async function expireUnpaidOrders() {
  await getDb().update(orders).set({ status: 'expired' }).where(and(eq(orders.status, 'pending'), lt(orders.expiresAt, new Date())));
}

// --- Admin: review orders ---

adminPaymentRoutes.post('/orders/:id/approve', requirePermission('orders:write'), validate(z.object({ note: z.string().trim().max(500).optional() })), async c => {
  const id = c.req.param('id');
  const row = await settleOrder(id, 'paid', { by: c.get('authUser').id, note: c.req.valid('json').note });
  return row ? c.json({ data: await findOrderOutput(id) }) : c.json(error('NOT_FOUND', 'Order not found'), 404);
});

adminPaymentRoutes.post('/orders/:id/reject', requirePermission('orders:write'), validate(z.object({ note: z.string().trim().min(3).max(500) })), async c => {
  const id = c.req.param('id');
  const current = await getDb().query.orders.findFirst({ where: eq(orders.id, id) });
  if (!current) return c.json(error('NOT_FOUND', 'Order not found'), 404);
  if (current.status === 'paid') return c.json(error('ORDER_ALREADY_PAID', 'A paid order cannot be rejected; use a point correction instead'), 409);
  await settleOrder(id, 'rejected', { by: c.get('authUser').id, note: c.req.valid('json').note });
  return c.json({ data: await findOrderOutput(id) });
});

// --- Admin: bank accounts and QRIS ---

const accountInput = z.object({
  type: z.enum(['bank', 'qris']),
  label: z.string().trim().min(2).max(128),
  accountNumber: z.string().trim().regex(/^[0-9][0-9 .-]{3,62}$/, 'Account number may contain digits, spaces, dots or dashes').nullish(),
  accountHolder: z.string().trim().min(2).max(255),
  qrImageUrl: z.string().regex(/^\/uploads\/payment\/[0-9a-f-]{36}\.(png|jpg|gif|webp)$/).nullish(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).default(0),
}).refine(value => value.type !== 'bank' || !!value.accountNumber, { message: 'Bank account number is required', path: ['accountNumber'] })
  .refine(value => value.type !== 'qris' || !!value.qrImageUrl, { message: 'QRIS image is required', path: ['qrImageUrl'] });
const accountValues = (input: z.infer<typeof accountInput>) => ({
  ...input, accountNumber: input.type === 'bank' ? input.accountNumber! : null, qrImageUrl: input.type === 'qris' ? input.qrImageUrl! : null,
});

adminPaymentRoutes.get('/accounts', requirePermission('settings:write'), async c => c.json({ data: (await accountsQuery()).map(accountOutput) }));

adminPaymentRoutes.post('/accounts', requirePermission('settings:write'), validate(accountInput), async c => {
  const id = crypto.randomUUID();
  await getDb().insert(paymentAccounts).values({ id, ...accountValues(c.req.valid('json')), createdAt: new Date() });
  return c.json({ data: accountOutput((await getDb().query.paymentAccounts.findFirst({ where: eq(paymentAccounts.id, id) }))!) }, 201);
});

adminPaymentRoutes.put('/accounts/:id', requirePermission('settings:write'), validate(accountInput), async c => {
  const id = c.req.param('id');
  const [result] = await getDb().update(paymentAccounts).set(accountValues(c.req.valid('json'))).where(eq(paymentAccounts.id, id));
  if (!result.affectedRows) return c.json(error('NOT_FOUND', 'Payment account not found'), 404);
  return c.json({ data: accountOutput((await getDb().query.paymentAccounts.findFirst({ where: eq(paymentAccounts.id, id) }))!) });
});

// Orders keep their own copy of the account details, so deleting an account does not affect them.
adminPaymentRoutes.delete('/accounts/:id', requirePermission('settings:write'), async c => {
  const [result] = await getDb().delete(paymentAccounts).where(eq(paymentAccounts.id, c.req.param('id')));
  return result.affectedRows ? c.json({ data: { deleted: true } }) : c.json(error('NOT_FOUND', 'Payment account not found'), 404);
});
