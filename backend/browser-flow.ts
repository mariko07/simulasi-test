import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { eq } from 'drizzle-orm';
import { getDb, closeDatabase } from './src/db/client';
import { attempts, orders, partnerLeads, pointLedger, supportTickets, userPackages, users } from './src/db/schema';

const suffix = crypto.randomUUID();
const email = `e2e-${suffix}@example.test`;
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors: string[] = [];
page.on('pageerror', error => errors.push(`JS: ${error.message}`));
page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
page.on('response', response => { if (response.status() >= 500) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
let userId = '';
try {
  await page.goto('http://localhost:3000/#public-home', { waitUntil: 'networkidle' });
  console.log('initial browser state:', (await page.locator('body').innerText()).slice(0, 300), errors);
  await page.getByRole('button', { name: 'Coba Gratis' }).first().click();
  const auth = page.getByRole('dialog');
  await auth.getByPlaceholder('Contoh: Budi Pratama').fill(`E2E ${suffix.slice(0, 8)}`);
  await auth.getByPlaceholder('nama@email.com').fill(email);
  await auth.getByPlaceholder('Minimal 6 karakter').fill('TestPassword123!');
  await auth.getByRole('button', { name: /Daftar & Dapatkan/ }).click();
  await page.waitForURL('**/#member-dashboard', { timeout: 15000 });
  console.log('registered and reached member dashboard');
  const session = await (await context.request.get('http://localhost:4000/api/v1/auth/session')).json();
  userId = session.data.user.id;
  assert.equal(session.data.user.points, 35);

  await page.getByRole('button', { name: 'Poin & Top Up' }).first().click();
  await page.getByRole('heading', { name: 'Beli & Top Up Poin' }).waitFor();
  await page.getByRole('button', { name: /Lanjut ke Simulator Gateway/ }).click();
  await page.getByRole('heading', { name: 'Simulator Gateway Pembayaran' }).waitFor();
  await page.getByRole('button', { name: 'Sukses (+Poin)' }).click();
  await page.getByText('Pembayaran demo berhasil; poin telah ditambahkan.').waitFor();
  const credited = await (await context.request.get('http://localhost:4000/api/v1/auth/session')).json();
  assert.equal(credited.data.user.points, 90);
  await page.getByRole('button', { name: /Gunakan Poin di Katalog/ }).click();
  await page.getByRole('heading', { name: 'Katalog Tryout CBT' }).waitFor();
  console.log('development top up credited and catalog opened');

  await page.getByPlaceholder('Cari nama ujian, subtes, materi...').fill('Mini Tryout Plus');
  await page.getByRole('button', { name: 'Beli Akses (5 Poin)' }).click();
  await page.getByRole('dialog', { name: 'Konfirmasi Pembelian Paket' }).getByRole('button', { name: /Konfirmasi|Beli/ }).last().click();
  await page.waitForURL('**/#ujian-*', { timeout: 15000 });
  await page.getByRole('heading', { name: /Mini Tryout Plus/ }).waitFor({ timeout: 15000 });
  assert.match(page.url(), /#ujian-/);
  const afterPurchase = await (await context.request.get('http://localhost:4000/api/v1/auth/session')).json();
  assert.equal(afterPurchase.data.user.points, 85);
  console.log('paid package purchased and exam opened');

  await page.getByRole('button', { name: /Mulai Ujian \(Mode Timer Resmi\)/ }).click();
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  await page.getByRole('button', { name: 'Ragu-ragu' }).click();
  const option = page.locator('main button').filter({ has: page.locator('span') }).filter({ hasText: /^A/ }).first();
  await option.click();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  await page.getByRole('button', { name: 'Selesai Ujian' }).first().click();
  await page.getByRole('dialog', { name: 'Konfirmasi Selesai Ujian' }).getByRole('button', { name: 'Ya, Selesai & Kirim' }).click();
  await page.getByText('Laporan Evaluasi Hasil').waitFor({ timeout: 15000 });
  console.log('exam autosave, reload, submit, and results verified');

  await page.getByRole('button', { name: 'Ke Dashboard' }).click();
  await page.getByRole('button', { name: 'Riwayat Transaksi' }).first().click();
  await page.getByRole('heading', { name: /Riwayat Transaksi/ }).waitFor();
  await page.getByRole('button', { name: 'Riwayat Simulasi' }).first().click();
  await page.getByRole('heading', { name: /Riwayat Simulasi/ }).waitFor();
  console.log('transaction and exam history opened');
  const memberPages: Record<string, string> = {
    'member-dashboard': 'Paket Siap Dikerjakan', 'member-catalog': 'Katalog Tryout CBT', 'member-my-packages': 'Paket Tryout Saya',
    'member-topup': 'Beli & Top Up Poin', 'member-transactions': 'Riwayat Transaksi Top Up', 'member-simulations': 'Riwayat Simulasi Ujian',
    'member-progress': 'Progres & Analisis Belajar', 'member-leaderboard': 'Leaderboard Ujian', 'member-profile': 'Pengaturan Profil & Akun', 'member-help': 'Pusat Bantuan & Tiket Support',
  };
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [route, expected] of Object.entries(memberPages)) {
      await page.goto(`http://localhost:3000/#${route}`, { waitUntil: 'networkidle' });
      await page.locator('main').getByText(expected, { exact: false }).first().waitFor({ timeout: 10000 });
      const state = await page.evaluate(() => ({ heading: document.querySelector('main h1,main h2,main h3')?.textContent?.trim(), overflow: document.documentElement.scrollWidth - window.innerWidth, alerts: Array.from(document.querySelectorAll('[role="alert"]')).map(node => node.textContent?.trim()) }));
      assert.ok(state.overflow <= 4, `${width} ${route}: overflow ${state.overflow}px`);
      assert.deepEqual(state.alerts, [], `${width} ${route}: alert`);
      console.log(`${width} ${route}: ${state.heading}`);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/#member-profile', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Pengaturan Profil & Akun' }).waitFor();
  await page.locator('main input[type="text"]').first().fill(`Profil E2E ${suffix.slice(0, 8)}`);
  await page.getByRole('button', { name: 'Simpan Perubahan' }).click();
  await page.getByText(/Profil berhasil disimpan/).waitFor();
  assert.equal((await (await context.request.get('http://localhost:4000/api/v1/auth/session')).json()).data.user.name, `Profil E2E ${suffix.slice(0, 8)}`);
  await page.goto('http://localhost:3000/#member-help', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Pusat Bantuan & Tiket Support' }).waitFor();
  await page.getByPlaceholder('Contoh: Kendala tampilan timer pengerjaan...').fill(`Tiket E2E ${suffix.slice(0, 8)}`);
  await page.getByPlaceholder('Tuliskan detail pertanyaan atau kendala yang Anda alami...').fill('Pengujian tiket bantuan lewat browser.');
  await page.getByRole('button', { name: 'Kirim Tiket Bantuan' }).click();
  await page.getByText(/Tiket bantuan berhasil terkirim/).waitFor();
  console.log('profile update and support ticket verified');

  await page.goto('http://localhost:3000/#public-partnership', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Kerjasama Penyelenggaraan/ }).waitFor();
  await page.getByPlaceholder('Contoh: SMA Negeri 1 Cemerlang').fill(`Lembaga E2E ${suffix.slice(0, 8)}`);
  await page.getByPlaceholder('Bpk / Ibu...').fill('Penguji Browser');
  await page.getByPlaceholder('pic@lembaga.sch.id').fill(email);
  await page.getByPlaceholder('0812xxxxxxxx').fill('081234567890');
  await page.getByRole('button', { name: 'Kirim Pengajuan Kerjasama' }).click();
  await page.getByText('Formulir Berhasil Terkirim!').waitFor();
  assert.ok(await getDb().query.partnerLeads.findFirst({ where: eq(partnerLeads.email, email) }));
  console.log('public lead form verified');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  if (userId) {
    const db = getDb();
    await db.delete(partnerLeads).where(eq(partnerLeads.email, email));
    await db.delete(attempts).where(eq(attempts.userId, userId));
    await db.delete(userPackages).where(eq(userPackages.userId, userId));
    await db.delete(pointLedger).where(eq(pointLedger.userId, userId));
    await db.delete(orders).where(eq(orders.userId, userId));
    await db.delete(supportTickets).where(eq(supportTickets.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
  }
  await closeDatabase();
}
