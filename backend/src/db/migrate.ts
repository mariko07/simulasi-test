import { migrate } from 'drizzle-orm/mysql2/migrator';
import { getDb, closeDatabase } from './client';

try {
  await migrate(getDb(), { migrationsFolder: './drizzle' });
  console.log('Migrations applied');
} finally {
  await closeDatabase();
}
