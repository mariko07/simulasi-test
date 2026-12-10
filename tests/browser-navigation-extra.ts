import { chromium, type Page } from 'playwright';

if (!process.env.SEED_MEMBER_EMAIL || !process.env.SEED_MEMBER_PASSWORD || !process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD) throw new Error('Seed credentials required');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
async function login(page: Page, email: string, password: string) {
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[type=email]').fill(email);
  await dialog.locator('input[type=password]').fill(password);
  await dialog.getByRole('button', { name: 'Masuk ke Platform' }).click();
  await dialog.waitFor({ state: 'hidden' });
}
try {
  const publicPage = await browser.newPage();
  await publicPage.goto('http://localhost:3000/#public-categories', { waitUntil: 'networkidle' });
  await publicPage.getByRole('button', { name: 'Buka Paket Ujian' }).first().click();
  if (!publicPage.url().includes('#public-category-')) throw new Error('Category detail navigation failed');
  await publicPage.goto('http://localhost:3000/#public-articles', { waitUntil: 'networkidle' });
  await publicPage.locator('main .group.cursor-pointer').first().click();
  if (!publicPage.url().includes('#public-article-detail/')) throw new Error('Article detail navigation failed');
  console.log('Public: category and article detail navigation passed');
  await publicPage.close();

  const member = await browser.newPage();
  await member.goto('http://localhost:3000/#member-simulations', { waitUntil: 'networkidle' });
  await login(member, process.env.SEED_MEMBER_EMAIL, process.env.SEED_MEMBER_PASSWORD);
  const started = await member.request.post('http://localhost:4000/api/v1/exam/attempts', { data: { packageId: 'pkg-lpdp-mini-free', mode: 'exam' }, headers: { Origin: 'http://localhost:3000' } });
  if (!started.ok()) throw new Error(`History setup start failed: ${started.status()}`);
  const attemptId = (await started.json()).data.attempt.id;
  const submitted = await member.request.post(`http://localhost:4000/api/v1/exam/attempts/${attemptId}/submit`, { data: {}, headers: { Origin: 'http://localhost:3000' } });
  if (!submitted.ok()) throw new Error(`History setup submit failed: ${submitted.status()}`);
  await member.reload({ waitUntil: 'networkidle' });
  await member.getByRole('heading', { name: 'Riwayat Simulasi Ujian' }).waitFor();
  await member.getByRole('button', { name: 'Buka Pembahasan' }).first().click();
  await member.getByText('Perolehan Nilai Akhir').waitFor();
  console.log('Member: history to result explanation passed');
  await member.close();

  const admin = await browser.newPage();
  await admin.goto('http://localhost:3000/#admin-dashboard', { waitUntil: 'networkidle' });
  await login(admin, process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD);
  await admin.goto('http://localhost:3000/#admin-leads', { waitUntil: 'networkidle' });
  const lead = admin.locator('tr').filter({ hasText: 'Stage 7 Test School' }).first();
  await lead.waitFor();
  const responsePromise = admin.waitForResponse(response => response.url().includes('/admin/business/leads/') && response.request().method() === 'PUT');
  await lead.locator('select').selectOption('dihubungi');
  const response = await responsePromise;
  if (!response.ok()) throw new Error(`Lead status API failed: ${response.status()}`);
  await admin.waitForTimeout(500);
  if (await lead.locator('select').inputValue() !== 'dihubungi') throw new Error('Lead status did not update');
  await admin.goto('http://localhost:3000/#admin-tickets', { waitUntil: 'networkidle' });
  await admin.getByText('Stage 7 ticket', { exact: true }).first().waitFor();
  console.log('Admin: lead status and support ticket visibility passed');
} finally {
  await browser.close();
}
