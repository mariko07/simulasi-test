import { expect, it } from 'bun:test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { getDb, closeDatabase } from './db/client';
import { categories, questions, subcategories, users } from './db/schema';
import { closeRedis } from './cache/client';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');
const json = (method: string, value: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(value) });

async function login(email?: string, password?: string) {
  const response = await app.request('/api/v1/auth/login', json('POST', { email, password }));
  expect(response.status).toBe(200);
  return response.headers.get('set-cookie')!.split(';')[0];
}

run('CRUD master data, question bank, PDF preview/correction/confirm, and authorization', async () => {
  const admin = await login(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD);
  const member = await login(process.env.SEED_MEMBER_EMAIL, process.env.SEED_MEMBER_PASSWORD);
  let categoryId: string | undefined;
  const temporaryUsers: string[] = [];
  try {
    const publicList = await app.request('/api/v1/categories');
    expect(publicList.status).toBe(200);
    expect((await publicList.json() as { data: unknown[] }).data.length).toBeGreaterThanOrEqual(6);

    const forbidden = await app.request('/api/v1/admin/master/categories', { headers: { Cookie: member } });
    expect(forbidden.status).toBe(403);
    const unauth = await app.request('/api/v1/admin/questions');
    expect(unauth.status).toBe(401);
    const invalid = await app.request('/api/v1/admin/questions', json('POST', { text: 'bad' }, admin));
    expect(invalid.status).toBe(400);

    const suffix = crypto.randomUUID().slice(0, 8);
    const inputCategory = { name: `Integration ${suffix}`, slug: `integration-${suffix}`, tagline: 'Testing', description: 'CRUD test category', available: true, pastelBg: '#E5F5ED', accentColor: '#0F9E9A', iconName: 'BookOpen', imageFallbackKeyword: 'test' };
    const created = await app.request('/api/v1/admin/master/categories', json('POST', inputCategory, admin));
    expect(created.status).toBe(201);
    categoryId = (await created.json() as { data: { id: string } }).data.id;
    const duplicateCategory = await app.request('/api/v1/admin/master/categories', json('POST', inputCategory, admin));
    expect(duplicateCategory.status).toBe(409);
    const updated = await app.request(`/api/v1/admin/master/categories/${categoryId}`, json('PUT', { ...inputCategory, name: `Updated ${suffix}` }, admin));
    expect(updated.status).toBe(200);
    const sub = await app.request(`/api/v1/admin/master/categories/${categoryId}/subcategories`, json('POST', { name: 'Subtes Satu', slug: 'subtes-satu', position: 0 }, admin));
    expect(sub.status).toBe(201);
    const subId = (await sub.json() as { data: { id: string } }).data.id;
    const updatedSub = await app.request(`/api/v1/admin/master/subcategories/${subId}`, json('PUT', { name: 'Subtes Baru', slug: 'subtes-baru', position: 1 }, admin));
    expect(updatedSub.status).toBe(200);

    const questionInput = { categoryId, subcategoryId: subId, section: 'TWK', subTopic: 'Integrasi', text: 'Pertanyaan soal pertama untuk pengujian?', options: ['A', 'B', 'C', 'D', 'E'].map((id, index) => ({ id, text: `Pilihan ${index + 1}` })), correctOptionId: 'B', explanation: 'B adalah kunci benar.', pointsCorrect: 5, pointsWrong: 0, status: 'draft' };
    const question = await app.request('/api/v1/admin/questions', json('POST', questionInput, admin));
    expect(question.status).toBe(201);
    const questionId = (await question.json() as { data: { id: string } }).data.id;
    const duplicateQuestion = await app.request('/api/v1/admin/questions', json('POST', questionInput, admin));
    expect(duplicateQuestion.status).toBe(409);
    const updateQuestion = await app.request(`/api/v1/admin/questions/${questionId}`, json('PUT', { ...questionInput, explanation: 'Pembahasan diperbarui.' }, admin));
    expect(updateQuestion.status).toBe(200);
    expect((await updateQuestion.json() as { data: { version: number } }).data.version).toBe(2);
    const memberDenied = await app.request('/api/v1/admin/questions', json('POST', questionInput, member));
    expect(memberDenied.status).toBe(403);
    const rolePassword = 'RoleTestPassword123!';
    const roleHash = await Bun.password.hash(rolePassword, { algorithm: 'argon2id' });
    for (const role of ['editor_soal', 'reviewer'] as const) {
      const id = crypto.randomUUID(); temporaryUsers.push(id);
      await getDb().insert(users).values({ id, name: role, email: `${role}-${suffix}@example.test`, passwordHash: roleHash, role, status: 'active', points: 0, createdAt: new Date() });
    }
    const editor = await login(`editor_soal-${suffix}@example.test`, rolePassword);
    const reviewer = await login(`reviewer-${suffix}@example.test`, rolePassword);
    const editorMasterDenied = await app.request('/api/v1/admin/master/categories', json('POST', { ...inputCategory, slug: `editor-${suffix}` }, editor));
    expect(editorMasterDenied.status).toBe(403);
    const editorQuestion = await app.request('/api/v1/admin/questions', json('POST', { ...questionInput, subcategoryId: null, text: 'Soal editor untuk uji otorisasi?' }, editor));
    expect(editorQuestion.status).toBe(201);
    const editorQuestionId = (await editorQuestion.json() as { data: { id: string } }).data.id;
    const editorPublish = await app.request(`/api/v1/admin/questions/${editorQuestionId}`, json('PUT', { ...questionInput, subcategoryId: null, text: 'Soal editor untuk uji otorisasi?', status: 'published' }, editor));
    expect(editorPublish.status).toBe(403);
    const reviewerPublish = await app.request(`/api/v1/admin/questions/${editorQuestionId}`, json('PUT', { ...questionInput, subcategoryId: null, text: 'Soal editor untuk uji otorisasi?', status: 'published' }, reviewer));
    expect(reviewerPublish.status).toBe(200);
    const reviewerDraft = await app.request('/api/v1/admin/questions', json('POST', { ...questionInput, text: 'Soal reviewer tidak boleh membuat draft?' }, reviewer));
    expect(reviewerDraft.status).toBe(403);
    const editorApprove = await app.request('/api/v1/admin/questions/approve', json('POST', { ids: [editorQuestionId] }, editor));
    expect(editorApprove.status).toBe(403);
    await app.request('/api/v1/auth/logout', json('POST', {}, editor));
    await app.request('/api/v1/auth/logout', json('POST', {}, reviewer));

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([600, 800]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const lines = [
      '1. Pertanyaan soal pertama untuk pengujian?', 'A. Pilihan 1', 'B. Pilihan 2', 'C. Pilihan 3', 'D. Pilihan 4', 'E. Pilihan 5', 'Kunci: B', 'Skor: 5', 'Pembahasan: Duplikat.',
      '2. Pertanyaan baru dari PDF untuk pengujian?', 'A. Opsi A', 'B. Opsi B', 'C. Opsi C', 'D. Opsi D', 'E. Opsi E', 'Kunci: B', 'Skor: A=1, B=5, C=3, D=2, E=4', 'Pembahasan: Jawaban B terbaik.',
      '3. Pertanyaan belum lengkap untuk koreksi?', 'A. Opsi A', 'B. Opsi B', 'Kunci: B', 'Skor: 5',
    ];
    lines.forEach((line, index) => page.drawText(line, { x: 40, y: 780 - index * 23, size: 10, font }));
    const form = new FormData();
    form.set('file', new File([await pdf.save()], 'questions.pdf', { type: 'application/pdf' }));
    form.set('categoryId', categoryId); form.set('subcategoryId', crypto.randomUUID()); form.set('section', 'TWK');
    const badSub = await app.request('/api/v1/admin/questions/import/preview', { method: 'POST', headers: { Cookie: admin, Origin: 'http://localhost:3000' }, body: form });
    expect(badSub.status).toBe(400);
    form.set('subcategoryId', subId); form.set('subTopic', 'Integrasi');
    const preview = await app.request('/api/v1/admin/questions/import/preview', { method: 'POST', headers: { Cookie: admin, Origin: 'http://localhost:3000' }, body: form });
    expect(preview.status).toBe(200);
    const draftResponse = await preview.json() as { data: { draftId: string; rows: { row: number; question: Record<string, unknown>; issues: string[]; duplicateId?: string }[] } };
    const draft = draftResponse.data;
    expect(draft.rows).toHaveLength(3);
    expect(draft.rows[0].duplicateId).toBe(questionId);
    expect(draft.rows[2].issues.length).toBeGreaterThan(0);
    const corrected = draft.rows.map(row => {
      if (row.row === 3) return { row: row.row, included: true, question: { ...row.question, options: ['A', 'B', 'C', 'D', 'E'].map(id => ({ id, text: `Opsi ${id}` })), explanation: 'Pembahasan hasil koreksi.' } };
      return { row: row.row, included: true, question: row.question };
    });
    const confirmed = await app.request('/api/v1/admin/questions/import/confirm', json('POST', { draftId: draft.draftId, confirm: true, rows: corrected }, admin));
    expect(confirmed.status).toBe(200);
    const result = (await confirmed.json() as { data: { savedCount: number; failedCount: number; failed: { reason: string }[] } }).data;
    expect(result.savedCount).toBe(2);
    const imported = await getDb().select().from(questions).where(eq(questions.categoryId, categoryId));
    expect(imported.filter(row => row.status === 'draft' && row.body.includes('PDF')).map(row => row.subcategoryId)).toEqual([subId]);
    expect(imported.filter(row => row.body.includes('koreksi')).map(row => row.subcategoryId)).toEqual([subId]);
    // Bulk approval changes drafts only; the published question keeps its status.
    const rows = await getDb().select().from(questions).where(eq(questions.categoryId, categoryId));
    const drafts = rows.filter(row => row.status === 'draft').length;
    const approve = async () => (await (await app.request('/api/v1/admin/questions/approve', json('POST', { ids: rows.map(row => row.id) }, admin))).json() as { data: { approvedCount: number } }).data.approvedCount;
    expect(await approve()).toBe(drafts);
    expect(await approve()).toBe(0);
    const after = await getDb().select().from(questions).where(eq(questions.categoryId, categoryId));
    expect(after.filter(row => row.status === 'approved')).toHaveLength(drafts);
    expect(after.filter(row => row.status === 'published')).toHaveLength(rows.length - drafts);
    // Regression: manual entry must use a real category id, with and without a subcategory.
    const wrongCategory = await app.request('/api/v1/admin/questions', json('POST', { ...questionInput, categoryId: 'tidak-ada', subcategoryId: null }, admin));
    expect(wrongCategory.status).toBe(400);
    expect((await wrongCategory.json() as { error: { message: string } }).error.message).toBe('Category not found');
    expect(result.failedCount).toBe(1);
    expect(result.failed[0].reason).toContain('Duplikat');
    const replay = await app.request('/api/v1/admin/questions/import/confirm', json('POST', { draftId: draft.draftId, confirm: true, rows: corrected }, admin));
    expect(replay.status).toBe(410);

    // TKP: scores come from the Skor line, and a question without them is not saved.
    const tkpPdf = await PDFDocument.create();
    const tkpPage = tkpPdf.addPage([600, 800]);
    const tkpFont = await tkpPdf.embedFont(StandardFonts.Helvetica);
    const tkpOptions = ['A. Opsi A', 'B. Opsi B', 'C. Opsi C', 'D. Opsi D', 'E. Opsi E'];
    [
      'Nomor 70.', '[TKP • Pelayanan Publik]', 'Soal TKP dengan skor lengkap?', ...tkpOptions, 'Skor: A (5) | B (4) | D (3) | C (2) | E (1)', 'Pembahasan: Skor 5 terbaik.',
      'Nomor 71.', '[TKP • Pelayanan Publik]', 'Soal TKP tanpa baris skor?', ...tkpOptions, 'Kunci: A', 'Pembahasan: Tanpa skor.',
    ].forEach((line, index) => tkpPage.drawText(line, { x: 40, y: 780 - index * 23, size: 10, font: tkpFont }));
    form.set('file', new File([await tkpPdf.save()], 'tkp.pdf', { type: 'application/pdf' }));
    const tkpPreview = await app.request('/api/v1/admin/questions/import/preview', { method: 'POST', headers: { Cookie: admin, Origin: 'http://localhost:3000' }, body: form });
    expect(tkpPreview.status).toBe(200);
    const tkpDraft = (await tkpPreview.json() as typeof draftResponse).data;
    const tkpConfirmed = await app.request('/api/v1/admin/questions/import/confirm', json('POST', { draftId: tkpDraft.draftId, confirm: true, rows: tkpDraft.rows.map(row => ({ row: row.row, included: true, question: row.question })) }, admin));
    expect(tkpConfirmed.status).toBe(200);
    const tkpResult = (await tkpConfirmed.json() as { data: { savedCount: number; failed: { row: number; reason: string }[] } }).data;
    expect(tkpResult.savedCount).toBe(1);
    expect(tkpResult.failed).toEqual([{ row: 71, reason: 'Skor TKP harus lengkap: A-E bernilai 1-5' }]);
    const stored = (await getDb().select().from(questions).where(eq(questions.categoryId, categoryId))).find(row => row.body === 'Soal TKP dengan skor lengkap?')!;
    expect((stored.options as { weight: number }[]).map(option => option.weight)).toEqual([5, 4, 2, 3, 1]);
    expect([stored.correctOptionId, stored.pointsCorrect]).toEqual(['A', 5]);

    const inUseSub =await app.request(`/api/v1/admin/master/subcategories/${subId}`, { method: 'DELETE', headers: { Cookie: admin, Origin: 'http://localhost:3000' } });
    expect(inUseSub.status).toBe(409);
    const deleteQuestion = await app.request(`/api/v1/admin/questions/${questionId}`, { method: 'DELETE', headers: { Cookie: admin, Origin: 'http://localhost:3000' } });
    expect(deleteQuestion.status).toBe(200);
  } finally {
    if (categoryId) {
      await getDb().delete(questions).where(eq(questions.categoryId, categoryId));
      await getDb().delete(subcategories).where(eq(subcategories.categoryId, categoryId));
      await getDb().delete(categories).where(eq(categories.id, categoryId));
    }
    for (const id of temporaryUsers) await getDb().delete(users).where(eq(users.id, id));
    await app.request('/api/v1/auth/logout', json('POST', {}, admin));
    await app.request('/api/v1/auth/logout', json('POST', {}, member));
    await closeRedis(); await closeDatabase();
  }
});
