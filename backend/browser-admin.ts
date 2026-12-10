import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { eq } from 'drizzle-orm';
import { getDb, closeDatabase } from './src/db/client';
import { articles, packageQuestions, packages } from './src/db/schema';
import { getRedis, closeRedis } from './src/cache/client';

assert.ok(process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD && process.env.SEED_MEMBER_EMAIL && process.env.SEED_MEMBER_PASSWORD, 'Local seed credentials required');
const suffix = crypto.randomUUID().slice(0, 8);
const packageTitle = `E2E Paket ${suffix}`;
const articleTitle = `E2E Artikel ${suffix}`;
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors: string[] = [];
page.on('pageerror', error => errors.push(`JS: ${error.message}`));
page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
page.on('response', response => { if (response.status() >= 500) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
let packageId = '';
let articleId = '';
try {
  await page.goto('http://localhost:3000/#public-home', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Masuk', exact: true }).first().click();
  const auth = page.getByRole('dialog');
  await auth.getByPlaceholder('nama@email.com').fill(process.env.SEED_ADMIN_EMAIL!);
  await auth.getByPlaceholder('Minimal 6 karakter').fill(process.env.SEED_ADMIN_PASSWORD!);
  await auth.getByRole('button', { name: 'Masuk ke Platform' }).click();
  await page.waitForURL('**/#admin-dashboard', { timeout: 15000 });
  await page.getByRole('heading', { name: 'Dashboard Operasional & Finansial' }).waitFor();
  console.log('admin login and dashboard verified');

  const adminPages: Record<string, string> = {
    'admin-dashboard': 'Dashboard Operasional & Finansial', 'admin-members': 'Manajemen Pengguna (Member)',
    'admin-questions': 'Bank Soal Computer Assisted Test (CBT)', 'admin-import-questions': 'Import Naskah Soal Massal',
    'admin-packages': 'Manajemen Paket Tryout', 'admin-orders': 'Manajemen Transaksi Top Up',
    'admin-ledger': 'Buku Kas Ledger Poin & Audit Koreksi', 'admin-articles': 'CMS Artikel & Optimasi SEO',
    'admin-leads': 'Lead Kerjasama Lembaga (B2B)', 'admin-tickets': 'Tiket Bantuan Pelanggan',
    'admin-roles': 'Matriks Hak Akses Peran (RBAC)', 'admin-settings': 'Pengaturan Sistem & Demonstrasi',
  };
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [route, heading] of Object.entries(adminPages)) {
      await page.goto(`http://localhost:3000/#${route}`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { name: heading }).waitFor({ timeout: 10000 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 4, `${width} ${route}: overflow ${overflow}px`);
      console.log(`${width} ${route}: ok`);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/#admin-packages', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Manajemen Paket Tryout' }).waitFor();
  await page.getByRole('button', { name: 'Buat Paket Baru' }).click();
  const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Simpan Paket' }) });
  await form.getByPlaceholder('Contoh: Paket Intensif CPNS SKD 2026').fill(packageTitle);
  await form.locator('input[type="checkbox"]').last().check();
  await form.getByRole('button', { name: 'Simpan Paket' }).click();
  await page.getByText(packageTitle).first().waitFor();
  const packageRows = (await (await context.request.get('http://localhost:4000/api/v1/packages')).json()).data;
  packageId = packageRows.find((row: { title: string }) => row.title === packageTitle)?.id || '';
  assert.ok(packageId, 'admin package was not published');
  console.log('admin package create reflected in public API');

  await page.goto('http://localhost:3000/#admin-articles', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'CMS Artikel & Optimasi SEO' }).waitFor();
  await page.getByRole('button', { name: 'Tulis Artikel Baru' }).click();
  const articleForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Simpan Artikel' }) });
  await articleForm.locator('input[type="text"]').first().fill(articleTitle);
  await articleForm.locator('textarea').first().fill('Ringkasan artikel E2E.');
  await articleForm.locator('textarea').nth(1).fill('Isi artikel E2E.');
  await articleForm.getByRole('button', { name: 'Simpan Artikel' }).click();
  await page.getByText(articleTitle).first().waitFor();
  articleId = (await getDb().query.articles.findFirst({ where: eq(articles.title, articleTitle) }))?.id || '';
  assert.ok(articleId);
  console.log('admin article create verified');

  const memberContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const memberPage = await memberContext.newPage();
  await memberPage.goto('http://localhost:3000/#public-home', { waitUntil: 'networkidle' });
  await memberPage.getByRole('button', { name: 'Masuk', exact: true }).first().click();
  const memberAuth = memberPage.getByRole('dialog');
  await memberAuth.getByPlaceholder('nama@email.com').fill(process.env.SEED_MEMBER_EMAIL!);
  await memberAuth.getByPlaceholder('Minimal 6 karakter').fill(process.env.SEED_MEMBER_PASSWORD!);
  await memberAuth.getByRole('button', { name: 'Masuk ke Platform' }).click();
  await memberPage.waitForURL('**/#member-dashboard', { timeout: 15000 });
  await memberPage.goto('http://localhost:3000/#member-catalog', { waitUntil: 'networkidle' });
  await memberPage.getByRole('heading', { name: 'Katalog Tryout CBT' }).waitFor();
  assert.ok(await memberPage.getByText(packageTitle).count(), 'admin package absent from member catalog');
  await memberPage.goto('http://localhost:3000/#public-articles', { waitUntil: 'networkidle' });
  await memberPage.getByRole('heading', { name: 'Artikel, Tips & Wawasan Kelulusan' }).waitFor();
  assert.ok(await memberPage.getByText(articleTitle).count(), 'admin article absent from public articles');
  await memberContext.close();
  console.log('admin changes reflected in member catalog and public articles');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  const db = getDb();
  if (packageId) {
    await db.delete(packageQuestions).where(eq(packageQuestions.packageId, packageId));
    await db.delete(packages).where(eq(packages.id, packageId));
    await (await getRedis()).del('catalog:packages');
  }
  if (articleId) await db.delete(articles).where(eq(articles.id, articleId));
  await closeDatabase();
  await closeRedis();
}
