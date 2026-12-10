import { Hono } from 'hono';
import { permissionsFor } from './permissions';
import { requireAuth, requirePermission, publicUser, type AuthEnv } from './middleware';

export const protectedRoutes = new Hono<AuthEnv>();
protectedRoutes.use('/auth/me', requireAuth);
protectedRoutes.get('/auth/me', c => c.json({ data: { user: publicUser(c.get('authUser')), permissions: permissionsFor(c.get('authUser').role) } }));
protectedRoutes.use('/admin/*', requireAuth);
protectedRoutes.get('/admin/permissions', requirePermission('members:read'), c => c.json({ data: { role: c.get('authUser').role, permissions: permissionsFor(c.get('authUser').role) } }));
protectedRoutes.get('/admin/finance-access', requirePermission('orders:write'), c => c.json({ data: { allowed: true } }));
