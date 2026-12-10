import { chromium } from 'playwright';
import mysql from '../backend/node_modules/mysql2/promise';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl?.includes('simulasi_test_stage7_')) throw new Error('Timeout test requires isolated Stage 7 database');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const connection = await mysql.createConnection(databaseUrl);
try {
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/#ujian-pkg-cpns-free', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Mulai Ujian (Mode Timer Resmi)' }).click();
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  const attemptId = page.url().split('/').at(-1);
  if (!attemptId || !/^[0-9a-f-]{36}$/.test(attemptId)) throw new Error('Attempt ID missing from URL');
  if (await page.getByText('Kunci Jawaban').count()) throw new Error('Answer key exposed before completion');
  await connection.query('UPDATE attempts SET deadline_at = UTC_TIMESTAMP() - INTERVAL 1 SECOND WHERE id = ?', [attemptId]);
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText('Perolehan Nilai Akhir').waitFor({ timeout: 10000 }).catch(async () => { throw new Error(`Expired result missing at ${page.url()}: ${(await page.locator('body').innerText()).slice(0, 700)}`); });
  await page.getByText('Kunci Jawaban').first().waitFor();
  const response = await page.request.get(`http://localhost:4000/api/v1/exam/attempts/${attemptId}`);
  const result = await response.json() as { data: { attempt: { status: string; totalScore: number } } };
  if (result.data.attempt.status !== 'completed') throw new Error('Expired attempt not completed after refresh');
  console.log('Guest timeout E2E passed: attempt URL, hidden key, expired refresh, result and explanation');
} finally {
  await connection.end();
  await browser.close();
}
