import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  FRONTEND_ORIGIN: z.url().default('http://localhost:3000'),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  SIGNUP_BONUS_POINTS: z.coerce.number().int().min(0).max(100000).default(35),
  // Folder for uploaded question images, relative to the backend working directory or absolute.
  UPLOAD_DIR: z.string().min(1).default('uploads'),
});

export function loadEnv(source: Record<string, string | undefined> = process.env) {
  return schema.parse(source);
}
