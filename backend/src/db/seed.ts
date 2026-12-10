import { eq } from 'drizzle-orm';
import { getDb, closeDatabase } from './client';
import { pointLedger, users } from './schema';

if (process.env.NODE_ENV === 'production') throw new Error('Local seeder is disabled in production');

const accounts = [
  { role: 'super_admin' as const, name: 'Admin Lokal', email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, points: 0 },
  { role: 'member' as const, name: 'Member Lokal', email: process.env.SEED_MEMBER_EMAIL, password: process.env.SEED_MEMBER_PASSWORD, points: 35 },
];

if (accounts.some(account => !account.email || !account.password || account.password.length < 8)) {
  throw new Error('Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_MEMBER_EMAIL, and SEED_MEMBER_PASSWORD (8+ characters) in local environment');
}

try {
  const db = getDb();
  for (const account of accounts) {
    const email = account.email!.trim().toLowerCase();
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) {
      if (process.env.SEED_RESET_EXISTING === '1' && existing.role === account.role) {
        await db.update(users).set({ passwordHash: await Bun.password.hash(account.password!, { algorithm: 'argon2id' }) }).where(eq(users.id, existing.id));
        console.log(`Updated local account password: ${email}`);
      } else console.log(`Skipped existing account: ${email}`);
      continue;
    }
    const id = crypto.randomUUID();
    const now = new Date();
    await db.transaction(async tx => {
      await tx.insert(users).values({ id, name: account.name, email, passwordHash: await Bun.password.hash(account.password!, { algorithm: 'argon2id' }), role: account.role, status: 'active', points: account.points, createdAt: now });
      if (account.points) await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId: id, type: 'initial_balance', pointsDelta: account.points, balanceAfter: account.points, referenceId: id, description: 'Saldo awal akun lokal', createdAt: now, performedBy: 'seed' });
    });
    console.log(`Seeded ${account.role}: ${email}`);
  }
} finally {
  await closeDatabase();
}
