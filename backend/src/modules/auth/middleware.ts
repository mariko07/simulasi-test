import { createMiddleware } from 'hono/factory';
import { eq } from 'drizzle-orm';
import { getDb } from '../../db/client';
import { users } from '../../db/schema';
import { readSession } from './session';
import { hasPermission, type Permission } from './permissions';
import { roleAllowedOnSurface } from './surface';

export type AuthUser = typeof users.$inferSelect;
export type AuthEnv = { Variables: { authUser: AuthUser } };

export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const userId = await readSession(c);
  if (!userId) return c.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, 401);
  const user = await getDb().query.users.findFirst({ where: eq(users.id, userId) });
  if (!user || user.status !== 'active') return c.json({ error: { code: 'UNAUTHORIZED', message: 'Session is no longer valid' } }, 401);
  // In split mode a session only works on the domain meant for its role, so staff are never signed in on the member site.
  if (!roleAllowedOnSurface(c, user.role)) return c.json({ error: { code: 'UNAUTHORIZED', message: 'Session is not valid on this domain' } }, 401);
  c.set('authUser', user);
  await next();
});

export function requirePermission(permission: Permission) {
  return createMiddleware<AuthEnv>(async (c, next) => {
    if (!hasPermission(c.get('authUser').role, permission)) return c.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission' } }, 403);
    await next();
  });
}

export function publicUser(user: AuthUser) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, phone: user.phone, avatar: user.avatar, points: user.points, registeredAt: user.createdAt.toISOString() };
}
