import { getPool, closeDatabase } from './client';

const pool = getPool();
try {
  const [tables] = await pool.query("SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY table_name");
  const [foreignKeys] = await pool.query("SELECT COUNT(*) AS count FROM information_schema.key_column_usage WHERE table_schema = DATABASE() AND referenced_table_name IS NOT NULL");
  const [indexes] = await pool.query("SELECT table_name, index_name FROM information_schema.statistics WHERE table_schema = DATABASE() GROUP BY table_name, index_name ORDER BY table_name, index_name");
  const [negativeBalances] = await pool.query('SELECT COUNT(*) AS count FROM users WHERE points < 0');
  const [packageMismatches] = await pool.query('SELECT COUNT(*) AS count FROM packages p LEFT JOIN (SELECT package_id, COUNT(*) AS actual FROM package_questions GROUP BY package_id) q ON q.package_id = p.id WHERE p.total_questions <> COALESCE(q.actual, 0)');
  const [duplicateLedgerCredits] = await pool.query("SELECT COUNT(*) AS count FROM (SELECT reference_id FROM point_ledger WHERE type = 'topup' GROUP BY reference_id HAVING COUNT(*) > 1) d");
  const count = (rows: unknown) => Number((rows as { count: number }[])[0].count);
  const result = { tables, foreignKeyCount: count(foreignKeys), indexCount: (indexes as unknown[]).length, negativeBalanceCount: count(negativeBalances), packageQuestionCountMismatch: count(packageMismatches), duplicateTopupCredits: count(duplicateLedgerCredits) };
  console.log(JSON.stringify(result, null, 2));
  if (result.negativeBalanceCount || result.packageQuestionCountMismatch || result.duplicateTopupCredits) process.exitCode = 1;
} finally {
  await closeDatabase();
}
