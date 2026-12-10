import mysql from '../backend/node_modules/mysql2/promise';

const source = process.env.DATABASE_URL;
if (!source) throw new Error('DATABASE_URL is required');
const database = `simulasi_test_stage7_${Date.now()}`;
const connection = await mysql.createConnection(source);
try {
  await connection.query(`CREATE DATABASE \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
} finally {
  await connection.end();
}
const url = new URL(source);
url.pathname = `/${database}`;
await Bun.write('backend/.env.stage7', `DATABASE_URL=${url.toString()}\nREDIS_URL=redis://127.0.0.1:6380\nNODE_ENV=development\nPORT=4000\nFRONTEND_ORIGIN=http://localhost:3000\n`);
console.log(`Isolated database created: ${database}`);
