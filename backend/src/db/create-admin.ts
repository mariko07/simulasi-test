// Creates the first super_admin account. Unlike the seeders, it is allowed in production.
// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... [ADMIN_NAME=...] bun src/db/create-admin.ts
// Set ADMIN_RESET_PASSWORD=1 to change the password of an existing super_admin with that email.
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { closeDatabase, getDb } from './client';
import { users } from './schema';

const input = z.object({
  ADMIN_EMAIL: z.email().max(255).transform(value => value.trim().toLowerCase()),
  ADMIN_PASSWORD: z.string().min(12, 'ADMIN_PASSWORD must be at least 12 characters').max(128),
  ADMIN_NAME: z.string().trim().min(2).max(255).default('Super Admin'),
  ADMIN_RESET_PASSWORD: z.enum(['0', '1']).default('0'),
}).safeParse(process.env);

if (!input.success) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters). Optional: ADMIN_NAME, ADMIN_RESET_PASSWORD=1.');
  console.error(z.prettifyError(input.error));
  process.exit(1);
}

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name, ADMIN_RESET_PASSWORD: reset } = input.data;

try {
  const db = getDb();
  const passwordHash = await Bun.password.hash(password, { algorithm: 'argon2id' });
  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) {
    if (existing.role !== 'super_admin') {
      console.error(`${email} already exists with role ${existing.role}. Refusing to change it into an admin.`);
      process.exitCode = 1;
    } else if (reset === '1') {
      await db.update(users).set({ passwordHash, status: 'active' }).where(eq(users.id, existing.id));
      console.log(`Password updated for super_admin ${email}`);
    } else {
      console.log(`super_admin ${email} already exists. Set ADMIN_RESET_PASSWORD=1 to change its password.`);
    }
  } else {
    await db.insert(users).values({ id: crypto.randomUUID(), name, email, passwordHash, role: 'super_admin', status: 'active', points: 0, createdAt: new Date() });
    console.log(`Created super_admin ${email}`);
  }
} finally {
  await closeDatabase();
}
