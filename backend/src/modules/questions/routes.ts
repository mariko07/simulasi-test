import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { categories, packageQuestions, packages, questions, subcategories } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { hasPermission } from '../auth/permissions';
import { questionHash, questionInput, tierRank, tierSchema, toQuestion, type Tier } from './model';
import { packageTier } from '../packages/model';

export const questionRoutes = new Hono<AuthEnv>();
questionRoutes.use('*', requireAuth);

const validateQuestion = zValidator('json', questionInput, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid question', details: z.flattenError(result.error) } }, 400);
});

async function referenceError(categoryId: string, subcategoryId?: string | null) {
  const db = getDb();
  if (!await db.query.categories.findFirst({ where: eq(categories.id, categoryId) })) return 'Category not found';
  if (subcategoryId) {
    const sub = await db.query.subcategories.findFirst({ where: eq(subcategories.id, subcategoryId) });
    if (!sub || sub.categoryId !== categoryId) return 'Subcategory does not belong to category';
  }
  return null;
}

// Packages that hold any of these questions, to keep their contents within the package rules.
const packagesUsing = (ids: string[]) =>
  getDb().select({ questionId: packageQuestions.questionId, pointsCost: packages.pointsCost, isPremium: packages.isPremium, subcategoryId: packages.subcategoryId })
    .from(packageQuestions).innerJoin(packages, eq(packages.id, packageQuestions.packageId)).where(inArray(packageQuestions.questionId, ids));

function canSave(role: typeof questions.$inferSelect['status'] | string, userRole: AuthEnv['Variables']['authUser']['role']) {
  return ['approved', 'published'].includes(role) ? hasPermission(userRole, 'questions:review') : hasPermission(userRole, 'questions:write');
}

questionRoutes.get('/', requirePermission('questions:read'), async c => {
  const rows = await getDb().select().from(questions);
  return c.json({ data: rows.map(toQuestion) });
});
questionRoutes.get('/:id', requirePermission('questions:read'), async c => {
  const row = await getDb().query.questions.findFirst({ where: eq(questions.id, c.req.param('id')) });
  return row ? c.json({ data: toQuestion(row) }) : c.json({ error: { code: 'NOT_FOUND', message: 'Question not found' } }, 404);
});
questionRoutes.post('/', validateQuestion, async c => {
  const input = c.req.valid('json');
  if (!canSave(input.status, c.get('authUser').role)) return c.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission for question status' } }, 403);
  const refError = await referenceError(input.categoryId, input.subcategoryId);
  if (refError) return c.json({ error: { code: 'INVALID_REFERENCE', message: refError } }, 400);
  const hash = questionHash(input.categoryId, input.text, input);
  if (await getDb().query.questions.findFirst({ where: and(eq(questions.categoryId, input.categoryId), eq(questions.sourceHash, hash)) })) return c.json({ error: { code: 'DUPLICATE_QUESTION', message: 'Question already exists' } }, 409);
  const id = crypto.randomUUID();
  await getDb().insert(questions).values({ id, tier: input.tier ?? 'paid', categoryId: input.categoryId, subcategoryId: input.subcategoryId, section: input.section, subTopic: input.subTopic, body: input.text, imageUrl: input.imageUrl, options: input.options, sourceHash: hash, correctOptionId: input.correctOptionId, explanation: input.explanation, pointsCorrect: input.options.find(option => option.id === input.correctOptionId)?.weight ?? input.pointsCorrect, pointsWrong: input.pointsWrong, status: input.status, reviewerNotes: input.reviewerNotes, version: 1, updatedAt: new Date() });
  return c.json({ data: toQuestion((await getDb().query.questions.findFirst({ where: eq(questions.id, id) }))!) }, 201);
});
const approval = z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(5000) });
// Bulk review: only drafts change, so content and any other status stay as they are.
questionRoutes.post('/approve', requirePermission('questions:review'), zValidator('json', approval, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid question ids' } }, 400);
}), async c => {
  const { ids } = c.req.valid('json');
  const [result] = await getDb().update(questions).set({ status: 'approved', version: sql`${questions.version} + 1`, updatedAt: new Date() }).where(and(inArray(questions.id, ids), eq(questions.status, 'draft')));
  return c.json({ data: { approvedCount: result.affectedRows } });
});
const bulkIds = z.array(z.string().min(1).max(64)).min(1).max(5000);
const bulk = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid bulk request' } }, 400);
});
const usedInPackage = async (ids: string[]) =>
  new Set((await getDb().select({ id: packageQuestions.questionId }).from(packageQuestions).where(inArray(packageQuestions.questionId, ids))).map(row => row.id));

questionRoutes.post('/bulk-status', bulk(z.object({ ids: bulkIds, status: questionInput.shape.status.unwrap() })), async c => {
  const { ids, status } = c.req.valid('json');
  const role = c.get('authUser').role;
  const found = await getDb().select({ id: questions.id, status: questions.status }).from(questions).where(inArray(questions.id, ids));
  // Same rule as editing one question: entering or leaving approved/published needs review rights.
  if (!canSave(status, role) || (found.some(row => ['approved', 'published'].includes(row.status)) && !hasPermission(role, 'questions:review'))) return c.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission for question status' } }, 403);
  // Packages may only hold approved or published questions, so theirs cannot be moved out of those.
  const locked = ['approved', 'published'].includes(status) ? new Set<string>() : await usedInPackage(ids);
  const changing = found.filter(row => row.status !== status);
  const targets = changing.filter(row => !locked.has(row.id)).map(row => row.id);
  if (targets.length) await getDb().update(questions).set({ status, version: sql`${questions.version} + 1`, updatedAt: new Date() }).where(inArray(questions.id, targets));
  return c.json({ data: { updatedCount: targets.length, skippedInPackage: changing.length - targets.length } });
});
questionRoutes.post('/bulk-tier', requirePermission('questions:write'), bulk(z.object({ ids: bulkIds, tier: tierSchema })), async c => {
  const { ids, tier } = c.req.valid('json');
  const found = await getDb().select({ id: questions.id, status: questions.status, tier: questions.tier }).from(questions).where(inArray(questions.id, ids));
  if (found.some(row => ['approved', 'published'].includes(row.status)) && !hasPermission(c.get('authUser').role, 'questions:review')) return c.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission for question status' } }, 403);
  const locked = new Set((await packagesUsing(ids)).filter(use => tierRank(tier) > tierRank(packageTier(use))).map(use => use.questionId));
  const changing = found.filter(row => row.tier !== tier);
  const targets = changing.filter(row => !locked.has(row.id)).map(row => row.id);
  if (targets.length) await getDb().update(questions).set({ tier, version: sql`${questions.version} + 1`, updatedAt: new Date() }).where(inArray(questions.id, targets));
  return c.json({ data: { updatedCount: targets.length, skippedInPackage: changing.length - targets.length } });
});
questionRoutes.post('/bulk-delete', requirePermission('questions:delete'), bulk(z.object({ ids: bulkIds })), async c => {
  const { ids } = c.req.valid('json');
  const found = await getDb().select({ id: questions.id, status: questions.status }).from(questions).where(inArray(questions.id, ids));
  const locked = await usedInPackage(ids);
  const free = found.filter(row => !locked.has(row.id));
  const targets = free.filter(row => ['draft', 'archived'].includes(row.status)).map(row => row.id);
  if (targets.length) await getDb().delete(questions).where(inArray(questions.id, targets));
  return c.json({ data: { deletedCount: targets.length, skippedInPackage: found.length - free.length, skippedStatus: free.length - targets.length } });
});
questionRoutes.put('/:id', validateQuestion, async c => {
  const id = c.req.param('id');
  const previous = await getDb().query.questions.findFirst({ where: eq(questions.id, id) });
  if (!previous) return c.json({ error: { code: 'NOT_FOUND', message: 'Question not found' } }, 404);
  const input = c.req.valid('json');
  if (!canSave(input.status, c.get('authUser').role) || (['approved', 'published'].includes(previous.status) && !hasPermission(c.get('authUser').role, 'questions:review'))) return c.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission for question status' } }, 403);
  const refError = await referenceError(input.categoryId, input.subcategoryId);
  if (refError) return c.json({ error: { code: 'INVALID_REFERENCE', message: refError } }, 400);
  const hash = questionHash(input.categoryId, input.text, input);
  const duplicate = await getDb().query.questions.findFirst({ where: and(eq(questions.categoryId, input.categoryId), eq(questions.sourceHash, hash)) });
  if (duplicate && duplicate.id !== id) return c.json({ error: { code: 'DUPLICATE_QUESTION', message: 'Question already exists' } }, 409);
  const tier = (input.tier ?? previous.tier) as Tier;
  const uses = await packagesUsing([id]);
  if (uses.some(use => tierRank(tier) > tierRank(packageTier(use)))) return c.json({ error: { code: 'TIER_CONFLICT', message: 'Soal ini dipakai paket dengan jenis lebih rendah. Keluarkan dari paket itu dulu.' } }, 409);
  if (uses.some(use => use.subcategoryId && use.subcategoryId !== input.subcategoryId)) return c.json({ error: { code: 'SUBCATEGORY_CONFLICT', message: 'Soal ini dipakai paket subkategori lain. Keluarkan dari paket itu dulu.' } }, 409);
  await getDb().update(questions).set({ tier, categoryId: input.categoryId, subcategoryId: input.subcategoryId, section: input.section, subTopic: input.subTopic, body: input.text, imageUrl: input.imageUrl, options: input.options, sourceHash: hash, correctOptionId: input.correctOptionId, explanation: input.explanation, pointsCorrect: input.options.find(option => option.id === input.correctOptionId)?.weight ?? input.pointsCorrect, pointsWrong: input.pointsWrong, status: input.status, reviewerNotes: input.reviewerNotes, version: previous.version + 1, updatedAt: new Date() }).where(eq(questions.id, id));
  return c.json({ data: toQuestion((await getDb().query.questions.findFirst({ where: eq(questions.id, id) }))!) });
});
questionRoutes.delete('/:id', requirePermission('questions:delete'), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.questions.findFirst({ where: eq(questions.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Question not found' } }, 404);
  if (await getDb().query.packageQuestions.findFirst({ where: (table, { eq }) => eq(table.questionId, id) })) return c.json({ error: { code: 'QUESTION_IN_USE', message: 'Question belongs to a package' } }, 409);
  await getDb().delete(questions).where(eq(questions.id, id));
  return c.json({ data: { deleted: true } });
});
