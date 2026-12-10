import { chromium } from 'playwright';
import { PDFDocument, StandardFonts } from '../backend/node_modules/pdf-lib';

if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD) throw new Error('Seed admin credentials required');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
try {
  const pdf = await PDFDocument.create();
  const sheet = pdf.addPage([600, 800]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const question = `Stage 7 PDF question ${Date.now()}?`;
  [
    `1. ${question}`,
    'A. Option one', 'B. Option two', 'C. Option three', 'D. Option four', 'E. Option five',
    'Kunci: B', 'Skor: 5', 'Pembahasan: Option B is correct.',
  ].forEach((line, index) => sheet.drawText(line, { x: 40, y: 760 - index * 24, size: 11, font }));
  const buffer = await pdf.save();
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://localhost:3000/#admin-import-questions', { waitUntil: 'networkidle' });
  const auth = page.getByRole('dialog');
  await auth.locator('input[type=email]').fill(process.env.SEED_ADMIN_EMAIL);
  await auth.locator('input[type=password]').fill(process.env.SEED_ADMIN_PASSWORD);
  await auth.getByRole('button', { name: 'Masuk ke Platform' }).click();
  await auth.waitFor({ state: 'hidden' });
  await page.goto('http://localhost:3000/#admin-import-questions', { waitUntil: 'networkidle' });
  await page.locator('input[type=file]').setInputFiles({ name: 'stage7-question.pdf', mimeType: 'application/pdf', buffer: Buffer.from(buffer) });
  await page.getByRole('button', { name: /^Lanjutkan ke Validasi/ }).click();
  await page.getByText('Langkah 2: Pratinjau & Validasi Soal').waitFor();
  await page.getByText('1 soal valid, 0 perlu koreksi atau dilewati.').waitFor();
  await page.getByRole('button', { name: 'Konfirmasi Import ke Bank Soal' }).click();
  await page.getByText('Import Soal Selesai').waitFor();
  await page.getByText('1 butir soal tersimpan sebagai draft.').waitFor();
  if (errors.length) throw new Error(errors.join('; '));
  console.log('Admin PDF import E2E passed: upload, preview, validation, confirm');
} finally {
  await browser.close();
}
