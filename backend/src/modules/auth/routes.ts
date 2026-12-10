import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { attempts, pointLedger, users } from '../../db/schema';
import { allowAuthAttempt } from './rate-limit';
import { createSession, readSession, revokeSession } from './session';
import { publicUser } from './middleware';
import { loadEnv } from '../../config/env';

export const authRoutes = new Hono();
authRoutes.get('/session', async c => {
  const userId = await readSession(c);
  const user = userId ? await getDb().query.users.findFirst({ where: eq(users.id, userId) }) : null;
  return c.json({ data: { user: user?.status === 'active' ? publicUser(user) : null } });
});
const email = z.email().max(255).transform(value => value.trim().toLowerCase());
const password = z.string().min(6).max(128);
const registerSchema = z.object({ name: z.string().trim().min(2).max(255), email, password, phone: z.string().trim().max(32).optional() });
const loginSchema = z.object({ email, password: z.string().min(1) });
const validate = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: z.flattenError(result.error) } }, 400);
});

authRoutes.post('/register', validate(registerSchema), async c => {
  const input = c.req.valid('json');
  if (!await allowAuthAttempt('register', input.email)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const db = getDb();
  const guestId = await readSession(c);
  const guest = guestId ? await db.query.users.findFirst({ where: eq(users.id, guestId) }) : null;
  if (await db.query.users.findFirst({ where: eq(users.email, input.email) })) return c.json({ error: { code: 'EMAIL_EXISTS', message: 'Email already registered' } }, 409);
  const now = new Date();
  const signupBonus = loadEnv().SIGNUP_BONUS_POINTS;
  const user = { id: crypto.randomUUID(), name: input.name, email: input.email, passwordHash: await Bun.password.hash(input.password, { algorithm: 'argon2id' as const }), role: 'member' as const, status: 'active' as const, phone: input.phone || null, points: signupBonus, createdAt: now };
  try {
    await db.transaction(async tx => {
      await tx.insert(users).values(user);
      if (guest?.email.endsWith('@local.invalid')) await tx.update(attempts).set({ userId: user.id }).where(eq(attempts.userId, guest.id));
      if (signupBonus) await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: user.id, type: 'initial_balance', pointsDelta: signupBonus, balanceAfter: signupBonus, referenceId: user.id, description: 'Saldo awal registrasi', createdAt: now, performedBy: 'system' });
    });
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') return c.json({ error: { code: 'EMAIL_EXISTS', message: 'Email already registered' } }, 409);
    throw error;
  }
  await createSession(c, user.id);
  return c.json({ data: { user: publicUser({ ...user, avatar: null }) } }, 201);
});

authRoutes.post('/login', validate(loginSchema), async c => {
  const input = c.req.valid('json');
  if (!await allowAuthAttempt('login', input.email)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const user = await getDb().query.users.findFirst({ where: eq(users.email, input.email) });
  if (!user || !await Bun.password.verify(input.password, user.passwordHash)) return c.json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } }, 401);
  if (user.status !== 'active') return c.json({ error: { code: 'ACCOUNT_SUSPENDED', message: 'Account is suspended' } }, 403);
  await createSession(c, user.id);
  return c.json({ data: { user: publicUser(user) } });
});

authRoutes.post('/logout', async c => {
  await revokeSession(c);
  return c.json({ data: { success: true } });
});

authRoutes.post('/guest', async c => {
  const existingId = await readSession(c);
  if (existingId) {
    const existing = await getDb().query.users.findFirst({ where: eq(users.id, existingId) });
    if (existing?.status === 'active') return c.json({ data: { user: publicUser(existing) } });
  }
  if (!await allowAuthAttempt('guest', c.req.header('x-forwarded-for') || 'local')) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const id = crypto.randomUUID();
  const user = { id, name: 'Peserta Tamu', email: `guest-${id}@local.invalid`, passwordHash: await Bun.password.hash(crypto.randomUUID(), { algorithm: 'argon2id' as const }), role: 'member' as const, status: 'active' as const, phone: null, avatar: null, points: 0, createdAt: new Date() };
  await getDb().insert(users).values(user);
  await createSession(c, id);
  return c.json({ data: { user: publicUser(user) } }, 201);
});
