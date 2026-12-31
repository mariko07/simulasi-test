import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getRedis } from '../../cache/client';
import { getDb } from '../../db/client';
import { categories, questions, subcategories } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { isTkp, optionSchema, questionHash, questionInput, tierSchema, tkpScoring, toQuestion, type Tier } from './model';
import { extractPdfText, parseQuestionText, type ImportRow } from './pdf-parser';
import { allowRateAttempt } from '../auth/rate-limit';

type Draft = { userId: string; categoryId: string; subcategoryId: string | null; tier?: Tier; rows: ImportRow[] };
const draftKey = (id: string) => `question-import:${id}`;
const belongsTo = async (subcategoryId: string, categoryId: string) =>
  (await getDb().query.subcategories.findFirst({ where: eq(subcategories.id, subcategoryId) }))?.categoryId === categoryId;
const invalidSubcategory = { error: { code: 'INVALID_SUBCATEGORY', message: 'Subkategori tidak ditemukan pada kategori ini' } };
const scoredFields = z.object({ section: z.string(), subTopic: z.string(), options: z.array(optionSchema) });
export const importRoutes = new Hono<AuthEnv>();
importRoutes.use('*', requireAuth, requirePermission('questions:write'));

importRoutes.post('/preview', async c => {
  if (!await allowRateAttempt('pdf-preview', c.get('authUser').id, 10, 100)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many requests' } }, 429);
  const form = await c.req.formData();
  const file = form.get('file');
  const categoryId = String(form.get('categoryId') || '');
  const subcategoryId = String(form.get('subcategoryId') || '') || null;
  const section = String(form.get('section') || 'Umum').trim();
  const subTopic = String(form.get('subTopic') || 'Import PDF').trim();
  const tier = tierSchema.catch('paid').parse(form.get('tier'));
  if (!(file instanceof File) || file.size > 5 * 1024 * 1024 || file.size < 8 || section.length > 128 || subTopic.length > 255) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'PDF must be 5 MB or less and metadata must be valid' } }, 400);
  if (!await getDb().query.categories.findFirst({ where: eq(categories.id, categoryId) })) return c.json({ error: { code: 'INVALID_CATEGORY', message: 'Category not found' } }, 400);
  if (subcategoryId && !await belongsTo(subcategoryId, categoryId)) return c.json(invalidSubcategory, 400);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') return c.json({ error: { code: 'INVALID_PDF', message: 'File is not a PDF' } }, 400);
  let text: string;
  try { text = await extractPdfText(bytes); }
  catch { return c.json({ error: { code: 'INVALID_PDF', message: 'PDF cannot be read' } }, 422); }
  if (!text.trim()) return c.json({ error: { code: 'NO_TEXT', message: 'PDF has no extractable text; OCR is required' } }, 422);
  const rows = parseQuestionText(text, categoryId, section, subTopic).map(row => ({ ...row, question: { ...row.question, subcategoryId, tier } }));
  if (!rows.length) return c.json({ error: { code: 'NO_QUESTIONS', message: 'No numbered questions found' } }, 422);
  if (rows.length > 200) return c.json({ error: { code: 'TOO_MANY_QUESTIONS', message: 'Maximum 200 questions per import' } }, 400);
  const existing = await getDb().select({ id: questions.id, sourceHash: questions.sourceHash, body: questions.body }).from(questions).where(eq(questions.categoryId, categoryId));
  const seen = new Map<string, string>();
  for (const item of existing) seen.set(item.sourceHash || questionHash(categoryId, item.body), item.id);
  for (const row of rows) {
    const parsed = questionInput.safeParse(row.question);
    if (!parsed.success) row.issues.push(...parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`));
    const hash = questionHash(categoryId, row.question.text, row.question);
    if (seen.has(hash)) { row.duplicateId = seen.get(hash); row.issues.push('Duplikat soal'); }
    else seen.set(hash, `baris ${row.row}`);
  }
  const draftId = crypto.randomUUID();
  const draft: Draft = { userId: c.get('authUser').id, categoryId, subcategoryId, tier, rows };
  await (await getRedis()).set(draftKey(draftId), JSON.stringify(draft), { EX: 1800 });
  return c.json({ data: { draftId, rows, summary: { total: rows.length, valid: rows.filter(row => !row.issues.length).length, failed: rows.filter(row => row.issues.length).length } } });
});

const confirmation = z.object({ draftId: z.uuid(), confirm: z.literal(true), rows: z.array(z.object({ row: z.number().int(), included: z.boolean(), question: z.unknown() })).max(200) });
importRoutes.post('/confirm', zValidator('json', confirmation, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Correct invalid rows before confirmation', details: z.flattenError(result.error) } }, 400);
}), async c => {
  const input = c.req.valid('json');
  const redis = await getRedis();
  const raw = await redis.get(draftKey(input.draftId));
  if (!raw) return c.json({ error: { code: 'DRAFT_EXPIRED', message: 'Preview expired; upload PDF again' } }, 410);
  const draft = JSON.parse(raw) as Draft;
  if (draft.userId !== c.get('authUser').id) return c.json({ error: { code: 'FORBIDDEN', message: 'Import belongs to another user' } }, 403);
  const allowedRows = new Set(draft.rows.map(row => row.row));
  if (input.rows.some(row => !allowedRows.has(row.row)) || new Set(input.rows.map(row => row.row)).size !== input.rows.length) return c.json({ error: { code: 'INVALID_ROWS', message: 'Rows do not match preview' } }, 400);
  // The subcategory may have been removed since the preview.
  if (draft.subcategoryId && !await belongsTo(draft.subcategoryId, draft.categoryId)) return c.json(invalidSubcategory, 409);
  const saved: ReturnType<typeof toQuestion>[] = [];
  const failed: { row: number; reason: string }[] = [];
  const existing = await getDb().select({ sourceHash: questions.sourceHash, body: questions.body }).from(questions).where(eq(questions.categoryId, draft.categoryId));
  const hashes = new Set(existing.map(item => item.sourceHash || questionHash(draft.categoryId, item.body)));
  for (const row of input.rows) {
    if (!row.included) continue;
    // Checked first, so an unscored TKP question is reported as such rather than as a missing key.
    const scored = scoredFields.safeParse(row.question);
    const tkp = scored.success && isTkp(scored.data);
    const scoring = tkp ? tkpScoring(scored.data.options) : null;
    if (tkp && !scoring) { failed.push({ row: row.row, reason: 'Skor TKP harus lengkap: A-E bernilai 1-5' }); continue; }
    const parsed = questionInput.safeParse(scoring ? { ...(row.question as object), ...scoring } : row.question);
    if (!parsed.success) { failed.push({ row: row.row, reason: parsed.error.issues.map(issue => issue.message).join('; ') }); continue; }
    const question = { ...parsed.data, categoryId: draft.categoryId, subcategoryId: draft.subcategoryId, tier: draft.tier ?? 'paid', status: 'draft' as const };
    const hash = questionHash(draft.categoryId, question.text, question);
    if (hashes.has(hash)) { failed.push({ row: row.row, reason: 'Duplikat soal' }); continue; }
    const id = crypto.randomUUID();
    try {
      await getDb().insert(questions).values({ id, tier: question.tier, categoryId: draft.categoryId, subcategoryId: question.subcategoryId, section: question.section, subTopic: question.subTopic, body: question.text, imageUrl: question.imageUrl, sourceHash: hash, options: question.options, correctOptionId: question.correctOptionId, explanation: question.explanation, pointsCorrect: question.options.find(option => option.id === question.correctOptionId)?.weight ?? question.pointsCorrect, pointsWrong: question.pointsWrong, status: 'draft', version: 1, updatedAt: new Date() });
      hashes.add(hash);
      saved.push(toQuestion((await getDb().query.questions.findFirst({ where: eq(questions.id, id) }))!));
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'ER_DUP_ENTRY') failed.push({ row: row.row, reason: 'Duplikat soal' });
      else throw error;
    }
  }
  await redis.del(draftKey(input.draftId));
  return c.json({ data: { saved, failed, savedCount: saved.length, failedCount: failed.length } });
});
