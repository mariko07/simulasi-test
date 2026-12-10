import { Hono } from 'hono';
import { getPool } from '../../db/client';
import { getRedis } from '../../cache/client';

export const healthRoutes = new Hono();

healthRoutes.get('/health', c => c.json({ status: 'ok', service: 'simulasi-test-api' }));

healthRoutes.get('/ready', async c => {
  const checks = { mysql: false, redis: false };
  try {
    await getPool().query('SELECT 1');
    checks.mysql = true;
  } catch (error) {
    console.error('MySQL readiness check failed:', error);
  }
  try {
    checks.redis = (await (await getRedis()).ping()) === 'PONG';
  } catch (error) {
    console.error('Redis readiness check failed:', error);
  }
  return c.json({ status: checks.mysql && checks.redis ? 'ready' : 'unavailable', checks }, checks.mysql && checks.redis ? 200 : 503);
});
