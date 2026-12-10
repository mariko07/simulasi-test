import { chromium } from 'playwright';
import { INITIAL_QUESTIONS } from '../frontend/src/services/mockData';

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors: string[] = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if (response.status() >= 500) errors.push(`HTTP ${response.status()} ${response.url()}`); });

async function api<T>(path: string): Promise<T> {
  const response = await page.request.get(`http://localhost:4000/api/v1${path}`);
  if (!response.ok()) throw new Error(`${path}: HTTP ${response.status()}`);
  return response.json() as Promise<T>;
}

try {
  await page.goto('http://localhost:3000/#member-catalog', { waitUntil: 'networkidle' });
  const auth = page.getByRole('dialog');
  await auth.waitFor();
  await auth.getByRole('button', { name: 'Daftar Gratis' }).click();
  await auth.locator('input[type=text]').fill('Stage 7 Browser Test');
  await auth.locator('input[type=email]').fill(`stage7-${crypto.randomUUID()}@example.test`);
  await auth.locator('input[type=password]').fill('Stage7Test123!');
  await auth.getByRole('button', { name: 'Daftar & Dapatkan 35 Poin' }).click();
  await auth.waitFor({ state: 'hidden' });
  await page.getByRole('heading', { name: 'Katalog Tryout CBT' }).waitFor();

  await page.getByPlaceholder('Cari nama ujian, subtes, materi...').fill('Mini Tryout Plus');
  await page.getByText('Menampilkan 1 paket tryout').waitFor();
  await page.locator('main select').first().selectOption('paid');
  await page.getByRole('button', { name: 'Beli Akses (5 Poin)' }).click();
  const purchase = page.getByRole('dialog', { name: 'Konfirmasi Pembelian Paket' });
  await purchase.waitFor();
  await purchase.getByRole('button', { name: 'Konfirmasi Beli Akses' }).click();
  await page.waitForURL('**/#ujian-pkg-mini-plus-logika', { timeout: 15000 });
  await page.getByText('4 Butir', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Mulai Ujian (Mode Timer Resmi)' }).click();
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  const active = await api<{ data: { attempt: { id: string; answers: Record<string, string>; deadlineTimestamp: number }; questions: { id: string }[] } }>('/exam/attempts/active?packageId=pkg-mini-plus-logika');
  if (!active.data || active.data.questions.length === 0) throw new Error('Exam did not start with questions');
  const attemptId = active.data.attempt.id;
  const questionId = active.data.questions[0].id;
  await page.getByText('A', { exact: true }).first().locator('..').click();
  await page.getByRole('button', { name: 'Ragu-ragu' }).click();
  await page.getByRole('button', { name: 'Berikutnya' }).click();
  await page.getByText(/Soal Nomor 2 dari/).waitFor();
  await page.waitForResponse(response => response.url().includes(`/answers/${questionId}`) && response.ok(), { timeout: 10000 }).catch(() => undefined);
  const saved = await api<{ data: { attempt: { answers: Record<string, string>; flaggedQuestionIds: string[] } } }>(`/exam/attempts/${attemptId}`);
  if (saved.data.attempt.answers[questionId] !== 'A' || !saved.data.attempt.flaggedQuestionIds.includes(questionId)) throw new Error('Autosave or flag did not persist');
  const beforeRefresh = await page.locator('header').getByText(/^\d{2}:\d{2}$/).first().textContent();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  const afterRefresh = await page.locator('header').getByText(/^\d{2}:\d{2}$/).first().textContent();
  if (!beforeRefresh || !afterRefresh || afterRefresh > beforeRefresh) throw new Error(`Timer reset: ${beforeRefresh} -> ${afterRefresh}`);
  const selected = await page.getByText('A', { exact: true }).first().locator('..').getAttribute('class');
  if (!selected?.includes('ring-1')) throw new Error('Answer not restored after refresh');
  await page.getByRole('button', { name: 'Selesai Ujian', exact: true }).first().click();
  const finish = page.getByRole('dialog', { name: 'Konfirmasi Selesai Ujian' });
  await finish.getByRole('button', { name: 'Kembali Mengerjakan' }).click();
  await page.getByRole('button', { name: 'Selesai Ujian', exact: true }).first().click();
  await finish.getByRole('button', { name: 'Ya, Selesai & Kirim' }).click();
  await page.getByText('Perolehan Nilai Akhir').waitFor();
  const result = await api<{ data: { attempt: { status: string; totalScore: number; answers: Record<string, string> }; questions: { explanation?: string }[] } }>(`/exam/attempts/${attemptId}`);
  if (result.data.attempt.status !== 'completed' || result.data.attempt.answers[questionId] !== 'A' || !result.data.questions[0].explanation) throw new Error('Submit, scoring, or explanation failed');
  for (const label of ['Semua', 'Salah', 'Benar', 'Ragu']) await page.getByRole('button', { name: new RegExp(`^${label} \\(`) }).click();
  await page.goto('http://localhost:3000/#ujian-pkg-lpdp-mini-free', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Mode Belajar (Tanpa Timer)' }).waitFor({ timeout: 10000 }).catch(async () => { throw new Error(`Study instructions missing at ${page.url()}: ${(await page.locator('body').innerText()).slice(0, 700)}`); });
  await page.getByText('3 Butir', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Mode Belajar (Tanpa Timer)' }).click();
  await page.getByText(/Soal Nomor 1 dari/).waitFor();
  if (await page.locator('header').getByText(/^\d{2}:\d{2}$/).count()) throw new Error('Study mode shows exam timer');
  const study = await api<{ data: { attempt: { id: string }; questions: { id: string }[] } }>('/exam/attempts/active?packageId=pkg-lpdp-mini-free');
  const correct = INITIAL_QUESTIONS.find(question => question.id === study.data.questions[0].id)?.correctOptionId;
  if (!correct) throw new Error('Seed answer key unavailable');
  await page.getByText(correct, { exact: true }).first().locator('..').click();
  await page.getByRole('button', { name: 'Selesai Ujian', exact: true }).first().click();
  await page.getByRole('dialog', { name: 'Konfirmasi Selesai Ujian' }).getByRole('button', { name: 'Ya, Selesai & Kirim' }).click();
  await page.getByText('Perolehan Nilai Akhir').waitFor();
  const studyResult = await api<{ data: { attempt: { totalScore: number; correctCount: number } } }>(`/exam/attempts/${study.data.attempt.id}`);
  if (studyResult.data.attempt.correctCount < 1 || studyResult.data.attempt.totalScore <= 0) throw new Error('Correct answer did not score');
  if (errors.length) throw new Error(errors.join('; '));
  console.log(`Exam E2E passed: purchase, autosave, flag, timer, refresh, submit, explanation, review filters, study mode, positive scoring=${studyResult.data.attempt.totalScore}`);
} finally {
  await browser.close();
}
