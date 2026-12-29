import { createHash, randomBytes } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { createMiddleware } from 'hono/factory';
import { zValidator } from '@hono/zod-validator';
import { and, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { attempts, passwordResetTokens, pointLedger, users } from '../../db/schema';
import { allowAuthAttempt, allowRateAttempt, clientIp } from './rate-limit';
import { mailConfigured, sendPasswordResetEmail } from './mailer';
import { createSession, readSession, revokeAllSessions, revokeSession } from './session';
import { publicUser, requireAuth, type AuthEnv } from './middleware';
import { loadEnv } from '../../config/env';
import { verifyGoogleCredential } from './google';
import { requestSurface, roleAllowedOnSurface, splitMode } from './surface';

export const authRoutes = new Hono<AuthEnv>();
authRoutes.get('/session', async c => {
  const userId = await readSession(c);
  const user = userId ? await getDb().query.users.findFirst({ where: eq(users.id, userId) }) : null;
  return c.json({ data: { user: user?.status === 'active' && roleAllowedOnSurface(c, user.role) ? publicUser(user) : null } });
});
const email = z.email().max(255).transform(value => value.trim().toLowerCase());
const password = z.string().min(6).max(128);
const registerSchema = z.object({ name: z.string().trim().min(2).max(255), email, password, phone: z.string().trim().max(32).optional() });
const loginSchema = z.object({ email, password: z.string().min(1) });
const validate = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: z.flattenError(result.error) } }, 400);
});

// Registration, guest sessions and Google sign-in belong to the member site; the backoffice only signs staff in.
const memberDomainOnly = () => createMiddleware(async (c, next) => {
  if (splitMode() && requestSurface(c) !== 'member') return c.json({ error: { code: 'MEMBER_DOMAIN_ONLY', message: 'Not available on this domain' } }, 403);
  await next();
});

// Creates a member with the signup bonus and takes over the exam attempts of the guest session, if any.
// Returns null when the email was taken in the meantime.
async function createMember(c: Context, input: { name: string; email: string; passwordHash: string; phone: string | null; avatar: string | null }) {
  const db = getDb();
  const guestId = await readSession(c);
  const guest = guestId ? await db.query.users.findFirst({ where: eq(users.id, guestId) }) : null;
  const now = new Date();
  const signupBonus = loadEnv().SIGNUP_BONUS_POINTS;
  const user = { id: crypto.randomUUID(), ...input, role: 'member' as const, status: 'active' as const, points: signupBonus, createdAt: now };
  try {
    await db.transaction(async tx => {
      await tx.insert(users).values(user);
      if (guest?.email.endsWith('@local.invalid')) await tx.update(attempts).set({ userId: user.id }).where(eq(attempts.userId, guest.id));
      if (signupBonus) await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: user.id, type: 'initial_balance', pointsDelta: signupBonus, balanceAfter: signupBonus, referenceId: user.id, description: 'Saldo awal registrasi', createdAt: now, performedBy: 'system' });
    });
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') return null;
    throw error;
  }
  return user;
}

authRoutes.post('/register', memberDomainOnly(), validate(registerSchema), async c => {
  const input = c.req.valid('json');
  if (!await allowAuthAttempt('register', input.email)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const db = getDb();
  if (await db.query.users.findFirst({ where: eq(users.email, input.email) })) return c.json({ error: { code: 'EMAIL_EXISTS', message: 'Email already registered' } }, 409);
  const user = await createMember(c, { name: input.name, email: input.email, passwordHash: await Bun.password.hash(input.password, { algorithm: 'argon2id' as const }), phone: input.phone || null, avatar: null });
  if (!user) return c.json({ error: { code: 'EMAIL_EXISTS', message: 'Email already registered' } }, 409);
  await createSession(c, user.id);
  return c.json({ data: { user: publicUser(user) } }, 201);
});

authRoutes.post('/login', validate(loginSchema), async c => {
  const input = c.req.valid('json');
  if (!await allowAuthAttempt('login', input.email)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const user = await getDb().query.users.findFirst({ where: eq(users.email, input.email) });
  if (!user || !await Bun.password.verify(input.password, user.passwordHash)) return c.json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } }, 401);
  if (user.status !== 'active') return c.json({ error: { code: 'ACCOUNT_SUSPENDED', message: 'Account is suspended' } }, 403);
  if (splitMode()) {
    const surface = requestSurface(c);
    // Staff cannot sign in on the member site, and it does not say why: to that form the account simply does not exist.
    if (surface === 'member' && user.role !== 'member') return c.json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } }, 401);
    if (surface === 'admin' && user.role === 'member') return c.json({ error: { code: 'NOT_STAFF', message: 'This account has no backoffice access' } }, 403);
    if (surface === 'unknown') return c.json({ error: { code: 'FORBIDDEN_ORIGIN', message: 'Sign in through the website' } }, 403);
  }
  await createSession(c, user.id);
  return c.json({ data: { user: publicUser(user) } });
});

// --- Sign in with Google ---

// The browser needs the public client id to render the Google button; null means the feature is switched off.
authRoutes.get('/config', c => c.json({ data: { googleClientId: loadEnv().GOOGLE_CLIENT_ID ?? null } }));

authRoutes.post('/google', memberDomainOnly(), validate(z.object({ credential: z.string().min(20).max(4096) })), async c => {
  const clientId = loadEnv().GOOGLE_CLIENT_ID;
  if (!clientId) return c.json({ error: { code: 'GOOGLE_UNCONFIGURED', message: 'Sign in with Google is not available' } }, 503);
  if (!await allowRateAttempt('google', clientIp(c), 20, 300)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const profile = await verifyGoogleCredential(c.req.valid('json').credential, clientId);
  if (!profile) return c.json({ error: { code: 'INVALID_GOOGLE_TOKEN', message: 'Google sign-in could not be verified' } }, 401);
  const db = getDb();
  let user = await db.query.users.findFirst({ where: eq(users.email, profile.email) });
  let created = false;
  if (!user) {
    // Nobody can sign in with this random password; the account is reached through Google (or "Lupa sandi").
    const made = await createMember(c, { name: profile.name, email: profile.email, passwordHash: await Bun.password.hash(randomBytes(32).toString('base64url'), { algorithm: 'argon2id' as const }), phone: null, avatar: profile.picture });
    user = made ?? await db.query.users.findFirst({ where: eq(users.email, profile.email) });
    created = Boolean(made);
  }
  if (!user) return c.json({ error: { code: 'INVALID_GOOGLE_TOKEN', message: 'Google sign-in could not be verified' } }, 401);
  if (user.status !== 'active') return c.json({ error: { code: 'ACCOUNT_SUSPENDED', message: 'Account is suspended' } }, 403);
  // Staff accounts keep password sign-in only.
  if (user.role !== 'member') return c.json({ error: { code: 'GOOGLE_NOT_ALLOWED', message: 'Staff accounts must sign in with email and password' } }, 403);
  // An account registered by email takes the Google photo the first time it signs in with Google.
  if (!user.avatar && profile.picture) {
    await db.update(users).set({ avatar: profile.picture }).where(eq(users.id, user.id));
    user = { ...user, avatar: profile.picture };
  }
  await createSession(c, user.id);
  return c.json({ data: { user: publicUser(user), created } }, created ? 201 : 200);
});

authRoutes.post('/logout', async c => {
  await revokeSession(c);
  return c.json({ data: { success: true } });
});

authRoutes.post('/guest', memberDomainOnly(), async c => {
  const existingId = await readSession(c);
  if (existingId) {
    const existing = await getDb().query.users.findFirst({ where: eq(users.id, existingId) });
    if (existing?.status === 'active' && roleAllowedOnSurface(c, existing.role)) return c.json({ data: { user: publicUser(existing) } });
  }
  if (!await allowAuthAttempt('guest', clientIp(c))) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const id = crypto.randomUUID();
  const user = { id, name: 'Peserta Tamu', email: `guest-${id}@local.invalid`, passwordHash: await Bun.password.hash(crypto.randomUUID(), { algorithm: 'argon2id' as const }), role: 'member' as const, status: 'active' as const, phone: null, avatar: null, points: 0, createdAt: new Date() };
  await getDb().insert(users).values(user);
  await createSession(c, id);
  return c.json({ data: { user: publicUser(user) } }, 201);
});

// --- Password reset by email ---

const RESET_TTL_MINUTES = 30;
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const resetToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

// Always answers the same way whether or not the email exists, so it cannot be used to discover accounts.
authRoutes.post('/password/forgot', validate(z.object({ email })), async c => {
  const { email: address } = c.req.valid('json');
  if (!mailConfigured() && loadEnv().NODE_ENV === 'production') return c.json({ error: { code: 'EMAIL_UNCONFIGURED', message: 'Password reset by email is not available yet' } }, 503);
  if (!await allowRateAttempt('password-forgot', address, 3, 100) || !await allowRateAttempt('password-forgot-ip', clientIp(c), 10, 100)) {
    return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  }
  const db = getDb();
  const user = await db.query.users.findFirst({ where: eq(users.email, address) });
  if (user && user.status === 'active' && !user.email.endsWith('@local.invalid')) {
    const token = randomBytes(32).toString('base64url'), now = new Date();
    await db.transaction(async tx => {
      // Only the newest link works.
      await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));
      await tx.insert(passwordResetTokens).values({ id: crypto.randomUUID(), userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(now.getTime() + RESET_TTL_MINUTES * 60_000), createdAt: now });
    });
    const { FRONTEND_ORIGIN, ADMIN_ORIGIN } = loadEnv();
    // Staff reset their password on the backoffice, members on the member site.
    const link = `${user.role !== 'member' && ADMIN_ORIGIN ? ADMIN_ORIGIN : FRONTEND_ORIGIN}/#reset-password/${token}`;
    // Not awaited: waiting for the mail server would make known emails answer slower than unknown ones.
    sendPasswordResetEmail(user.email, user.name, link, RESET_TTL_MINUTES).catch(error => console.error('Password reset email failed:', error));
  }
  return c.json({ data: { sent: true } });
});

// A wrong current password answers 400, not 401, so the signed-in page does not treat it as an expired session.
authRoutes.post('/password/change', requireAuth, validate(z.object({ currentPassword: z.string().min(1).max(128), newPassword: password })), async c => {
  const input = c.req.valid('json'), { id } = c.get('authUser');
  if (!await allowRateAttempt('password-change', id, 10, 200)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const db = getDb();
  const user = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!user || user.email.endsWith('@local.invalid')) return c.json({ error: { code: 'ACCOUNT_REQUIRED', message: 'Register an account first' } }, 403);
  if (!await Bun.password.verify(input.currentPassword, user.passwordHash)) return c.json({ error: { code: 'WRONG_PASSWORD', message: 'Password lama salah' } }, 400);
  const passwordHash = await Bun.password.hash(input.newPassword, { algorithm: 'argon2id' });
  await db.transaction(async tx => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, id));
    // A reset link requested with the old password must not work any more.
    await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, id));
  });
  // Every other device is signed out; this one gets a fresh session.
  await revokeAllSessions(id);
  await createSession(c, id);
  return c.json({ data: { changed: true } });
});

authRoutes.post('/password/reset', validate(z.object({ token: resetToken, password })), async c => {
  const input = c.req.valid('json');
  if (!await allowRateAttempt('password-reset-ip', clientIp(c), 10, 200)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts' } }, 429);
  const db = getDb();
  const row = await db.query.passwordResetTokens.findFirst({ where: eq(passwordResetTokens.tokenHash, hashToken(input.token)) });
  if (!row || row.usedAt || row.expiresAt < new Date()) return c.json({ error: { code: 'INVALID_TOKEN', message: 'The reset link is invalid or has expired' } }, 400);
  const user = await db.query.users.findFirst({ where: eq(users.id, row.userId) });
  if (!user || user.status !== 'active') return c.json({ error: { code: 'INVALID_TOKEN', message: 'The reset link is invalid or has expired' } }, 400);
  const passwordHash = await Bun.password.hash(input.password, { algorithm: 'argon2id' });
  const used = await db.transaction(async tx => {
    // Marking the token used in the same statement that checks it stops two parallel requests from both succeeding.
    const [result] = await tx.update(passwordResetTokens).set({ usedAt: new Date() }).where(and(eq(passwordResetTokens.id, row.id), isNull(passwordResetTokens.usedAt)));
    if (!result.affectedRows) return false;
    await tx.update(users).set({ passwordHash }).where(eq(users.id, user.id));
    return true;
  });
  if (!used) return c.json({ error: { code: 'INVALID_TOKEN', message: 'The reset link is invalid or has expired' } }, 400);
  // Sign out every device that used the old password.
  await revokeAllSessions(user.id);
  return c.json({ data: { reset: true } });
});
