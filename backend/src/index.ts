import { createApp } from './app';
import { closeRedis } from './cache/client';
import { loadEnv } from './config/env';
import { closeDatabase } from './db/client';
import { finalizeExpiredAttempts } from './modules/exam/routes';

const env = loadEnv();
const app = createApp(env.FRONTEND_ORIGIN);

const server = Bun.serve({ port: env.PORT, fetch: app.fetch });
console.log(`Simulasi Test API listening on http://localhost:${server.port}`);
const expirationSweep = setInterval(() => finalizeExpiredAttempts().catch(error => console.error('Exam expiration sweep failed:', error)), 10_000);

async function shutdown() {
  server.stop();
  clearInterval(expirationSweep);
  await Promise.all([closeDatabase(), closeRedis()]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
