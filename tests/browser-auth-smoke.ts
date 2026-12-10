import { chromium } from 'playwright';

const accounts = [
  { area: 'member', email: process.env.SEED_MEMBER_EMAIL, password: process.env.SEED_MEMBER_PASSWORD, route: 'member-dashboard', routes: ['member-catalog', 'member-my-packages', 'member-topup', 'member-transactions', 'member-simulations', 'member-progress', 'member-leaderboard', 'member-profile', 'member-help'] },
  { area: 'admin', email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, route: 'admin-dashboard', routes: ['admin-members', 'admin-questions', 'admin-import-questions', 'admin-packages', 'admin-orders', 'admin-ledger', 'admin-articles', 'admin-leads', 'admin-tickets', 'admin-roles', 'admin-settings'] },
];

if (accounts.some(account => !account.email || !account.password)) throw new Error('Seed account credentials are required');

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
try {
  const narrowPage = await browser.newPage({ viewport: { width: 320, height: 720 } });
  await narrowPage.goto('http://localhost:3000/#public-home', { waitUntil: 'networkidle' });
  await narrowPage.getByRole('button', { name: 'Buka Menu' }).click();
  await narrowPage.getByRole('button', { name: 'Masuk', exact: true }).click();
  await narrowPage.getByRole('dialog').waitFor({ state: 'visible' });
  console.log('320px menu: login entry passed');
  await narrowPage.close();
  for (const account of accounts) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 500) errors.push(`HTTP ${response.status()} ${response.url()}`); });
    await page.goto(`http://localhost:3000/#${account.route}`, { waitUntil: 'networkidle' });
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 15000 });
    await dialog.locator('input[type=email]').fill(account.email!);
    await dialog.locator('input[type=password]').fill(account.password!);
    await dialog.getByRole('button', { name: 'Masuk ke Platform' }).click();
    await page.waitForURL(`**/#${account.route}`, { timeout: 15000 });
    await dialog.waitFor({ state: 'hidden', timeout: 15000 });
    await page.locator('main').first().waitFor({ state: 'visible', timeout: 15000 });
    await page.getByText(account.area === 'member' ? 'Pemetaan Penguasaan Materi' : 'Dashboard Operasional & Finansial').first().waitFor({ state: 'visible', timeout: 15000 });
    for (const route of account.routes) {
      await page.goto(`http://localhost:3000/#${route}`, { waitUntil: 'networkidle' });
      await page.locator('text=Memuat Simulasi Test...').waitFor({ state: 'hidden', timeout: 15000 });
      const state = await page.evaluate(() => ({ content: document.querySelector('main')?.textContent?.trim().length ?? 0, overflow: document.documentElement.scrollWidth - window.innerWidth }));
      if (state.content < 20 || state.overflow > 4) errors.push(`${route}: content=${state.content}, overflow=${state.overflow}`);
    }
    if (errors.length) throw new Error(`${account.area}: ${errors.join('; ')}`);
    console.log(`${account.area}: login and ${account.routes.length + 1} routes passed`);
    await page.close();
  }
} finally {
  await browser.close();
}
