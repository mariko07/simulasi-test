import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { loadEnv } from '../config/env';
import * as schema from './schema';

let pool: mysql.Pool | undefined;

export function getPool() {
  const url = loadEnv().DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required for database access');
  return pool ??= mysql.createPool({ uri: url, connectionLimit: 10, timezone: 'Z' });
}

export function getDb() {
  return drizzle(getPool(), { schema, mode: 'default' });
}

export async function closeDatabase() {
  await pool?.end();
  pool = undefined;
}
