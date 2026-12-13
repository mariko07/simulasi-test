import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { loadEnv } from './config/env';
import { healthRoutes } from './modules/health/routes';
import { systemRoutes } from './modules/system/routes';
import { authRoutes } from './modules/auth/routes';
import { protectedRoutes } from './modules/auth/protected-routes';
import { publicMasterRoutes, adminMasterRoutes } from './modules/master/routes';
import { questionRoutes } from './modules/questions/routes';
import { importRoutes } from './modules/questions/import-routes';
import { publicPackageRoutes, adminPackageRoutes } from './modules/packages/routes';
import { examRoutes } from './modules/exam/routes';
import { adminPaymentRoutes, paymentRoutes } from './modules/payment/routes';
import { publicBusinessRoutes, memberBusinessRoutes, adminBusinessRoutes } from './modules/business/routes';
import { adminSettingsRoutes, publicSettingsRoutes } from './modules/settings/routes';
import { adminUploadRoutes, publicUploadRoutes } from './modules/uploads/routes';

export function createApp(origin = loadEnv().FRONTEND_ORIGIN) {
  const app = new Hono();
  app.use('*', cors({ origin, credentials: true, allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowHeaders: ['Content-Type', 'Authorization'] }));
  app.use('/api/v1/*', async (c, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method) && /(?:^|;\s*)simulasi_session=/.test(c.req.header('Cookie') || '')) {
      if (c.req.header('Origin') !== origin) return c.json({ error: { code: 'CSRF_REJECTED', message: 'Request origin is not allowed' } }, 403);
    }
    await next();
  });
  app.route('/api/v1', healthRoutes);
  app.route('/api/v1/system', systemRoutes);
  app.route('/api/v1/auth', authRoutes);
  app.route('/api/v1', protectedRoutes);
  app.route('/api/v1', publicMasterRoutes);
  app.route('/api/v1', publicPackageRoutes);
  app.route('/api/v1/admin/packages', adminPackageRoutes);
  app.route('/api/v1/exam', examRoutes);
  app.route('/api/v1/payment', paymentRoutes);
  app.route('/api/v1', publicBusinessRoutes);
  app.route('/api/v1/member', memberBusinessRoutes);
  app.route('/api/v1/admin/business', adminBusinessRoutes);
  app.route('/api/v1/admin/payment', adminPaymentRoutes);
  app.route('/api/v1/admin/master', adminMasterRoutes);
  app.route('/api/v1/admin/questions/import', importRoutes);
  app.route('/api/v1/admin/questions', questionRoutes);
  app.route('/api/v1', publicSettingsRoutes);
  app.route('/api/v1/admin/settings', adminSettingsRoutes);
  app.route('/api/v1/admin/uploads', adminUploadRoutes);
  app.route('/api/v1/uploads', publicUploadRoutes);
  app.notFound(c => c.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, 404));
  app.onError((error, c) => {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      return c.json({ error: { code: 'CONFLICT', message: 'Record already exists' } }, 409);
    }
    if (error instanceof HTTPException) {
      return c.json({ error: { code: 'HTTP_ERROR', message: error.message } }, error.status);
    }
    console.error(error);
    return c.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, 500);
  });
  return app;
}
