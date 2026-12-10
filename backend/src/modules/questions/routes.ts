import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { categories, questions, subcategories } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { hasPermission } from '../auth/permissions';
import { questionHash, questionInput, toQuestion } from './model';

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
  await getDb().insert(questions).values({ id, categoryId: input.categoryId, subcategoryId: input.subcategoryId, section: input.section, subTopic: input.subTopic, body: input.text, imageUrl: input.imageUrl, options: input.options, sourceHash: hash, correctOptionId: input.correctOptionId, explanation: input.explanation, pointsCorrect: input.options.find(option => option.id === input.correctOptionId)?.weight ?? input.pointsCorrect, pointsWrong: input.pointsWrong, status: input.status, reviewerNotes: input.reviewerNotes, version: 1, updatedAt: new Date() });
  return c.json({ data: toQuestion((await getDb().query.questions.findFirst({ where: eq(questions.id, id) }))!) }, 201);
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
  await getDb().update(questions).set({ categoryId: input.categoryId, subcategoryId: input.subcategoryId, section: input.section, subTopic: input.subTopic, body: input.text, imageUrl: input.imageUrl, options: input.options, sourceHash: hash, correctOptionId: input.correctOptionId, explanation: input.explanation, pointsCorrect: input.options.find(option => option.id === input.correctOptionId)?.weight ?? input.pointsCorrect, pointsWrong: input.pointsWrong, status: input.status, reviewerNotes: input.reviewerNotes, version: previous.version + 1, updatedAt: new Date() }).where(eq(questions.id, id));
  return c.json({ data: toQuestion((await getDb().query.questions.findFirst({ where: eq(questions.id, id) }))!) });
});
questionRoutes.delete('/:id', requirePermission('questions:delete'), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.questions.findFirst({ where: eq(questions.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Question not found' } }, 404);
  if (await getDb().query.packageQuestions.findFirst({ where: (table, { eq }) => eq(table.questionId, id) })) return c.json({ error: { code: 'QUESTION_IN_USE', message: 'Question belongs to a package' } }, 409);
  await getDb().delete(questions).where(eq(questions.id, id));
  return c.json({ data: { deleted: true } });
});
