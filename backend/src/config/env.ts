import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  // Use 127.0.0.1 in production so only the reverse proxy on the same machine can reach the API.
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // Set to true only behind a reverse proxy that overwrites X-Real-IP (see deploy/nginx.conf).
  TRUST_PROXY: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  FRONTEND_ORIGIN: z.url().default('http://localhost:3000'),
  // Address of the admin backoffice (e.g. https://backoffice.example.com). When set, the API runs in split mode:
  // staff sign in only there, members only on FRONTEND_ORIGIN, and /api/v1/admin/* answers only on this domain.
  // Empty keeps the single-domain behaviour. Each domain must proxy /api/ to this API (see deploy/nginx.conf).
  ADMIN_ORIGIN: z.string().trim().optional().transform(value => value || undefined).pipe(z.url().optional()),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  SIGNUP_BONUS_POINTS: z.coerce.number().int().min(0).max(100000).default(35),
  // Folder for uploaded question images, relative to the backend working directory or absolute.
  UPLOAD_DIR: z.string().min(1).default('uploads'),
  // SMTP for password reset emails. Without SMTP_HOST, production refuses reset requests
  // and development prints the reset link to the console instead.
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  // true for port 465 (implicit TLS); false for 587, which upgrades with STARTTLS.
  SMTP_SECURE: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  // OAuth client id of the "Masuk dengan Google" button (Google Cloud Console > Credentials > Web application).
  // Empty hides the button.
  GOOGLE_CLIENT_ID: z.string().trim().optional().transform(value => value || undefined),
  MAIL_FROM: z.string().default('Simulasi Test <no-reply@localhost>'),
});

export function loadEnv(source: Record<string, string | undefined> = process.env) {
  return schema.parse(source);
}
