import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { orders, pointLedger, topUpPlans, users } from '../../db/schema';
import { withLock } from '../../cache/lock';
import { loadEnv } from '../../config/env';
import { requireAuth, type AuthEnv } from '../auth/middleware';
import { getPaymentProvider } from './provider';

export const paymentRoutes = new Hono<AuthEnv>();
paymentRoutes.use('*', requireAuth);
export const paymentWebhookRoutes = new Hono();
const method = z.enum(['qris', 'va_bca', 'va_mandiri', 'va_bri', 'gopay', 'ovo']);
const orderInput = z.object({ planId: z.string().min(1), paymentMethod: method, idempotencyKey: z.uuid() });
const orderOutput = (row: typeof orders.$inferSelect, plan: typeof topUpPlans.$inferSelect, user: typeof users.$inferSelect) => ({
  id: row.id, orderNumber: row.orderNumber, userId: row.userId, userName: user.name, userEmail: user.email,
  topUpPlanId: plan.id, planName: `${plan.name} (${plan.basePoints + plan.bonusPoints} Poin)`,
  rupiahAmount: row.rupiahAmount, basePoints: row.basePoints, bonusPoints: row.bonusPoints, totalPoints: row.basePoints + row.bonusPoints,
  paymentMethod: row.paymentMethod, status: row.status, isSimulation: row.isSimulation, createdAt: row.createdAt.toISOString(), paidAt: row.paidAt?.toISOString(), ledgerCredited: row.ledgerCredited,
});
export async function listOrders(userId?: string) {
  const db = getDb();
  const query = db.select({ order: orders, plan: topUpPlans, user: users }).from(orders)
    .innerJoin(topUpPlans, eq(orders.topUpPlanId, topUpPlans.id)).innerJoin(users, eq(orders.userId, users.id)).$dynamic();
  const rows = await (userId ? query.where(eq(orders.userId, userId)) : query).orderBy(sql`${orders.createdAt} desc`);
  return rows.map(({ order, plan, user }) => orderOutput(order, plan, user));
}
paymentRoutes.get('/plans', async c => c.json({ data: (await getDb().select().from(topUpPlans)).map(plan => ({ ...plan, totalPoints: plan.basePoints + plan.bonusPoints })) }));
paymentRoutes.get('/orders', async c => c.json({ data: await listOrders(c.get('authUser').id) }));
paymentRoutes.post('/orders', zValidator('json', orderInput, (result, c) => !result.success ? c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid order' } }, 400) : undefined), async c => {
  const input = c.req.valid('json'); const user = c.get('authUser'); const db = getDb();
  if (user.email.endsWith('@local.invalid')) return c.json({ error: { code: 'ACCOUNT_REQUIRED', message: 'Register an account before purchasing points' } }, 403);
  if (!getPaymentProvider() && loadEnv().NODE_ENV !== 'development') return c.json({ error: { code: 'PROVIDER_UNCONFIGURED', message: 'Payment provider is not configured' } }, 503);
  return withLock(`order:${user.id}`, async () => {
    const existing = await db.query.orders.findFirst({ where: eq(orders.idempotencyKey, input.idempotencyKey) });
    if (existing) {
      if (existing.userId !== user.id || existing.topUpPlanId !== input.planId || existing.paymentMethod !== input.paymentMethod) return c.json({ error: { code: 'IDEMPOTENCY_CONFLICT', message: 'Idempotency key already used' } }, 409);
      const plan = await db.query.topUpPlans.findFirst({ where: eq(topUpPlans.id, existing.topUpPlanId) });
      return c.json({ data: orderOutput(existing, plan!, user) });
    }
    const plan = await db.query.topUpPlans.findFirst({ where: eq(topUpPlans.id, input.planId) });
    if (!plan) return c.json({ error: { code: 'NOT_FOUND', message: 'Top up plan not found' } }, 404);
    const now = new Date(), id = crypto.randomUUID();
    const provider = getPaymentProvider();
    const order = { id, orderNumber: `ORD-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${id.slice(0, 8).toUpperCase()}`, userId: user.id, topUpPlanId: plan.id, rupiahAmount: plan.rupiahPrice, basePoints: plan.basePoints, bonusPoints: plan.bonusPoints, paymentMethod: input.paymentMethod, status: 'pending', isSimulation: !provider && loadEnv().NODE_ENV === 'development', idempotencyKey: input.idempotencyKey, createdAt: now };
    await db.insert(orders).values(order);
    if (provider) await provider.createCheckout({ orderId: id, amount: plan.rupiahPrice, method: input.paymentMethod, reference: order.orderNumber });
    return c.json({ data: orderOutput({ ...order, paidAt: null, ledgerCredited: false }, plan, user) }, 201);
  });
});

export async function settleOrder(orderId: string, status: 'paid' | 'failed' | 'expired') {
  const db = getDb();
  const initial = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!initial) return null;
  return withLock(`wallet:${initial.userId}`, async () => {
    const row = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
    if (!row) return null;
    if (row.ledgerCredited || row.status === 'paid') return row;
    if (status !== 'paid') { await db.update(orders).set({ status }).where(eq(orders.id, orderId)); return (await db.query.orders.findFirst({ where: eq(orders.id, orderId) }))!; }
    await db.transaction(async tx => {
      const user = await tx.query.users.findFirst({ where: eq(users.id, row.userId) });
      if (!user) throw new Error('Order user missing');
      const balance = user.points + row.basePoints + row.bonusPoints;
      await tx.update(users).set({ points: balance }).where(eq(users.id, row.userId));
      await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: row.userId, type: 'topup', pointsDelta: row.basePoints, balanceAfter: user.points + row.basePoints, referenceId: row.id, description: `Top up ${row.orderNumber}`, createdAt: new Date(), performedBy: 'payment' });
      if (row.bonusPoints) await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: row.userId, type: 'bonus', pointsDelta: row.bonusPoints, balanceAfter: balance, referenceId: row.id, description: `Bonus ${row.orderNumber}`, createdAt: new Date(), performedBy: 'payment' });
      await tx.update(orders).set({ status: 'paid', paidAt: new Date(), ledgerCredited: true }).where(and(eq(orders.id, orderId), eq(orders.ledgerCredited, false)));
    });
    return (await db.query.orders.findFirst({ where: eq(orders.id, orderId) }))!;
  });
}

paymentRoutes.post('/orders/:id/simulate', zValidator('json', z.object({ status: z.enum(['paid', 'failed', 'expired']) })), async c => {
  if (loadEnv().NODE_ENV !== 'development') return c.json({ error: { code: 'NOT_AVAILABLE', message: 'Simulation is development only' } }, 404);
  const id = c.req.param('id');
  const row = await getDb().query.orders.findFirst({ where: and(eq(orders.id, id), eq(orders.userId, c.get('authUser').id)) });
  if (!row) return c.json({ error: { code: 'NOT_FOUND', message: 'Order not found' } }, 404);
  if (!row.isSimulation) return c.json({ error: { code: 'NOT_AVAILABLE', message: 'Order is not a simulation' } }, 403);
  const settled = await settleOrder(id, c.req.valid('json').status);
  const plan = await getDb().query.topUpPlans.findFirst({ where: eq(topUpPlans.id, row.topUpPlanId) });
  const user = await getDb().query.users.findFirst({ where: eq(users.id, row.userId) });
  return c.json({ data: orderOutput(settled!, plan!, user!) });
});

paymentWebhookRoutes.post('/webhook', async c => {
  const provider = getPaymentProvider();
  if (!provider) return c.json({ error: { code: 'PROVIDER_UNCONFIGURED', message: 'Payment provider is not configured' } }, 503);
  const notification = await provider.verifyNotification(await c.req.json(), c.req.raw.headers);
  const order = await getDb().query.orders.findFirst({ where: eq(orders.orderNumber, notification.reference) });
  if (!order) return c.json({ error: { code: 'NOT_FOUND', message: 'Order not found' } }, 404);
  await settleOrder(order.id, notification.status);
  return c.json({ data: { accepted: true } });
});
