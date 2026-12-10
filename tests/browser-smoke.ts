import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const routes = ['public-home', 'public-keunggulan', 'public-categories', 'public-free-tryout', 'public-points', 'public-articles', 'public-partnership', 'public-about', 'public-faq', 'public-terms', 'public-privacy'];
const widths = process.env.SMOKE_WIDTH ? [Number(process.env.SMOKE_WIDTH)] : [1440, 768, 390];
const problems: string[] = [];
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => problems.push(`${width}: JS ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') problems.push(`${width}: console ${message.text()}`); });
    page.on('response', response => { if (response.status() >= 500) problems.push(`${width}: HTTP ${response.status()} ${response.url()}`); });
    for (const route of routes) {
      await page.goto(`http://localhost:3000/#${route}`, { waitUntil: 'networkidle' });
      await page.locator('text=Memuat Simulasi Test...').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => undefined);
      const info = await page.evaluate(() => ({ heading: document.querySelector('h1')?.textContent?.trim() || '', overflow: document.documentElement.scrollWidth - window.innerWidth, buttons: document.querySelectorAll('button').length, alerts: Array.from(document.querySelectorAll('[role="alert"]')).map(node => node.textContent?.trim()) }));
      if (!info.heading) problems.push(`${width} ${route}: missing heading`);
      if (info.overflow > 4) {
        const offenders = await page.evaluate(() => Array.from(document.querySelectorAll('*')).filter(element => element.getBoundingClientRect().right > window.innerWidth + 3).slice(0, 8).map(element => { const rect = element.getBoundingClientRect(); const parent = element.parentElement?.getBoundingClientRect(); return `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)} [${rect.left},${rect.right}] parent=[${parent?.left},${parent?.right}]`; }));
        problems.push(`${width} ${route}: horizontal overflow ${info.overflow}px (${offenders.join(', ')})`);
      }
      if (info.alerts.length) problems.push(`${width} ${route}: alert ${info.alerts.join('; ')}`);
      console.log(`${width} ${route}: ${info.heading.slice(0, 48)}; buttons=${info.buttons}; overflow=${info.overflow}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ problems }, null, 2));
if (problems.length) process.exitCode = 1;
