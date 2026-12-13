import { createApp } from './app';
import { closeRedis } from './cache/client';
import { loadEnv } from './config/env';
import { closeDatabase } from './db/client';
import { finalizeExpiredAttempts } from './modules/exam/routes';
import { expireUnpaidOrders } from './modules/payment/routes';

const env = loadEnv();
const app = createApp(env.FRONTEND_ORIGIN);

const server = Bun.serve({ hostname: env.HOST, port: env.PORT, fetch: app.fetch });
console.log(`Simulasi Test API listening on http://${env.HOST}:${server.port}`);
const expirationSweep = setInterval(() => finalizeExpiredAttempts().catch(error => console.error('Exam expiration sweep failed:', error)), 10_000);
const orderSweep = setInterval(() => expireUnpaidOrders().catch(error => console.error('Order expiration sweep failed:', error)), 60_000);

async function shutdown() {
  server.stop();
  clearInterval(expirationSweep);
  clearInterval(orderSweep);
  await Promise.all([closeDatabase(), closeRedis()]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
