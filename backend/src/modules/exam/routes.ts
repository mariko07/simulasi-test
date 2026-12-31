import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { attempts, packageQuestions, packages, pointLedger, questions, userPackages, users } from '../../db/schema';
import { withLock } from '../../cache/lock';
import { requireAuth, type AuthEnv } from '../auth/middleware';
import type { ExamSection, ScoringRules } from '../packages/model';
import { publicQuestions, scoreAttempt, type Answers, type Snapshot, type SnapshotQuestion } from './scoring';

export const examRoutes = new Hono<AuthEnv>();
examRoutes.use('*', requireAuth);
const fail = (c: any, code: string, message: string, status: 400 | 403 | 404 | 409) => c.json({ error: { code, message } }, status);
const validate = <T extends z.ZodType>(schema: T) => zValidator('json', schema, (result, c) => !result.success ? c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid exam request' } }, 400) : undefined);
type AttemptRow = typeof attempts.$inferSelect;

function output(row: AttemptRow, includeQuestions = false) {
  const completed = row.status === 'completed';
  const result = completed ? row.result as ReturnType<typeof scoreAttempt> : null;
  const snapshot = row.snapshot as Snapshot;
  const attempt = {
    id: row.id, userId: row.userId, packageId: row.packageId, userPackageId: row.userPackageId || undefined,
    mode: row.mode, status: row.status, startedAt: row.startedAt.toISOString(), deadlineTimestamp: row.deadlineAt?.getTime() ?? 0,
    completedAt: row.completedAt?.toISOString(), timeSpentSeconds: row.timeSpentSeconds,
    answers: row.answers as Answers, flaggedQuestionIds: row.flaggedQuestionIds as string[],
    totalScore: completed ? row.totalScore : 0, maxScore: completed ? row.maxScore : 0,
    passingGradeReached: result?.passingGradeReached ?? false, correctCount: result?.correctCount ?? 0,
    wrongCount: result?.wrongCount ?? 0, emptyCount: result?.emptyCount ?? 0,
    correctQuestionIds: result?.correctQuestionIds ?? [], wrongQuestionIds: result?.wrongQuestionIds ?? [],
    sectionBreakdown: result?.sectionBreakdown ?? [], categoryBreakdown: result?.categoryBreakdown ?? [],
    subcategoryBreakdown: result?.subcategoryBreakdown ?? [], strongTopics: result?.strongTopics ?? [], weakTopics: result?.weakTopics ?? [],
  };
  return includeQuestions ? { attempt, questions: snapshot ? publicQuestions(snapshot, completed) : [], serverNow: Date.now() } : attempt;
}

async function finish(row: AttemptRow) {
  if (row.status === 'completed') return row;
  return withLock(`exam:${row.id}`, async () => {
    const db = getDb();
    const fresh = await db.query.attempts.findFirst({ where: eq(attempts.id, row.id) });
    if (!fresh || fresh.status === 'completed') return fresh ?? row;
    const result = scoreAttempt(fresh.snapshot as Snapshot, fresh.answers as Answers);
    const now = new Date();
    await db.update(attempts).set({ status: 'completed', completedAt: now, timeSpentSeconds: Math.max(0, Math.floor((now.getTime() - fresh.startedAt.getTime()) / 1000)), totalScore: result.totalScore, maxScore: result.maxScore, result }).where(and(eq(attempts.id, fresh.id), eq(attempts.status, 'in_progress')));
    return (await db.query.attempts.findFirst({ where: eq(attempts.id, row.id) }))!;
  });
}
async function current(row: AttemptRow) { return row.status === 'in_progress' && row.deadlineAt && row.deadlineAt.getTime() <= Date.now() ? finish(row) : row; }

export async function finalizeExpiredAttempts() {
  const rows = await getDb().select().from(attempts).where(and(eq(attempts.status, 'in_progress'), sql`${attempts.deadlineAt} <= UTC_TIMESTAMP()`));
  await Promise.all(rows.map(row => finish(row)));
}

examRoutes.get('/attempts', async c => {
  const rows = await getDb().select().from(attempts).where(eq(attempts.userId, c.get('authUser').id)).orderBy(sql`${attempts.startedAt} desc`);
  return c.json({ data: await Promise.all(rows.map(async row => output(await current(row)))) });
});
examRoutes.get('/attempts/active', async c => {
  const packageId = c.req.query('packageId');
  if (!packageId) return fail(c, 'VALIDATION_ERROR', 'packageId required', 400);
  const rows = await getDb().select().from(attempts).where(and(eq(attempts.userId, c.get('authUser').id), eq(attempts.packageId, packageId), eq(attempts.status, 'in_progress')));
  const row = rows.at(-1);
  return c.json({ data: row && (await current(row)).status === 'in_progress' ? output(row, true) : null });
});
examRoutes.get('/attempts/:id', async c => {
  const row = await getDb().query.attempts.findFirst({ where: and(eq(attempts.id, c.req.param('id')), eq(attempts.userId, c.get('authUser').id)) });
  return row ? c.json({ data: output(await current(row), true) }) : fail(c, 'NOT_FOUND', 'Attempt not found', 404);
});
examRoutes.post('/attempts', validate(z.object({ packageId: z.string(), mode: z.enum(['exam', 'study']) })), async c => {
  const { packageId, mode } = c.req.valid('json');
  const userId = c.get('authUser').id;
  return withLock(`start:${userId}:${packageId}`, async () => {
    const db = getDb();
    const pkg = await db.query.packages.findFirst({ where: eq(packages.id, packageId) });
    if (!pkg || !pkg.isPublished || pkg.isUpcoming) return fail(c, 'NOT_AVAILABLE', 'Package is unavailable', 403);
    const active = await db.query.attempts.findFirst({ where: and(eq(attempts.userId, userId), eq(attempts.packageId, packageId), eq(attempts.status, 'in_progress')) });
    if (active && (await current(active)).status === 'in_progress') return c.json({ data: output(active, true) });
    const ownedRows = await db.select().from(userPackages).where(and(eq(userPackages.userId, userId), eq(userPackages.packageId, packageId), eq(userPackages.status, 'active'))).orderBy(sql`${userPackages.purchasedAt} desc`);
    const owned = ownedRows.find(row => row.expiresAt.getTime() > Date.now() && (mode === 'study' || row.attemptsUsed < row.maxAttempts));
    if (pkg.pointsCost > 0 && (!owned || owned.expiresAt.getTime() <= Date.now())) return fail(c, 'ACCESS_REQUIRED', 'Package access required', 403);
    if (mode === 'exam' && owned && owned.attemptsUsed >= owned.maxAttempts) return fail(c, 'ATTEMPT_LIMIT', 'Attempt limit reached', 403);
    const links = await db.select().from(packageQuestions).where(eq(packageQuestions.packageId, packageId)).orderBy(packageQuestions.position);
    if (!links.length) return fail(c, 'NO_QUESTIONS', 'Package has no questions', 409);
    const questionRows = await db.select().from(questions).where(inArray(questions.id, links.map(link => link.questionId)));
    const byId = new Map(questionRows.map(q => [q.id, q]));
    const snapshot: Snapshot = { packageTitle: pkg.title, categoryId: pkg.categoryId, sections: pkg.sections as ExamSection[], scoring: (pkg.scoring ?? {}) as ScoringRules, questions: links.map(link => byId.get(link.questionId)).filter(q => q && ['approved', 'published'].includes(q.status)).map(q => ({ id: q!.id, categoryId: q!.categoryId, subcategoryId: q!.subcategoryId, section: q!.section, subTopic: q!.subTopic ?? '', text: q!.body, imageUrl: q!.imageUrl, options: q!.options as SnapshotQuestion['options'], correctOptionId: q!.correctOptionId as SnapshotQuestion['correctOptionId'], explanation: q!.explanation ?? '', pointsCorrect: q!.pointsCorrect, pointsWrong: q!.pointsWrong, version: q!.version })) };
    if (!snapshot.questions.length) return fail(c, 'NO_QUESTIONS', 'Package has no published questions', 409);
    const now = new Date(); const id = crypto.randomUUID();
    await db.transaction(async tx => {
      await tx.insert(attempts).values({ id, userId, packageId, userPackageId: owned?.id, mode, status: 'in_progress', startedAt: now, deadlineAt: mode === 'exam' ? new Date(now.getTime() + pkg.durationMinutes * 60000) : null, answers: {}, flaggedQuestionIds: [], snapshot });
      if (owned && mode === 'exam') await tx.update(userPackages).set({ attemptsUsed: sql`${userPackages.attemptsUsed} + 1` }).where(eq(userPackages.id, owned.id));
    });
    return c.json({ data: output((await db.query.attempts.findFirst({ where: eq(attempts.id, id) }))!, true) }, 201);
  });
});
examRoutes.put('/attempts/:id/answers/:questionId', validate(z.object({ optionId: z.enum(['A', 'B', 'C', 'D', 'E']) })), async c => {
  const { id, questionId } = c.req.param(); const userId = c.get('authUser').id;
  return withLock(`exam:${id}`, async () => {
    const db = getDb(); const row = await db.query.attempts.findFirst({ where: and(eq(attempts.id, id), eq(attempts.userId, userId)) });
    if (!row) return fail(c, 'NOT_FOUND', 'Attempt not found', 404);
    if (row.status !== 'in_progress' || (row.deadlineAt && row.deadlineAt.getTime() <= Date.now())) return fail(c, 'EXAM_ENDED', 'Exam has ended', 409);
    if (!(row.snapshot as Snapshot).questions.some(q => q.id === questionId)) return fail(c, 'INVALID_QUESTION', 'Question not in attempt', 400);
    const answers = { ...row.answers as Answers, [questionId]: c.req.valid('json').optionId };
    await db.update(attempts).set({ answers }).where(eq(attempts.id, id));
    return c.json({ data: { saved: true } });
  });
});
examRoutes.put('/attempts/:id/flags/:questionId', validate(z.object({ flagged: z.boolean() })), async c => {
  const { id, questionId } = c.req.param(); const userId = c.get('authUser').id;
  return withLock(`exam:${id}`, async () => {
    const db = getDb(); const row = await db.query.attempts.findFirst({ where: and(eq(attempts.id, id), eq(attempts.userId, userId)) });
    if (!row) return fail(c, 'NOT_FOUND', 'Attempt not found', 404);
    if (row.status !== 'in_progress' || (row.deadlineAt && row.deadlineAt.getTime() <= Date.now())) return fail(c, 'EXAM_ENDED', 'Exam has ended', 409);
    if (!(row.snapshot as Snapshot).questions.some(q => q.id === questionId)) return fail(c, 'INVALID_QUESTION', 'Question not in attempt', 400);
    const flags = new Set(row.flaggedQuestionIds as string[]);
    if (c.req.valid('json').flagged) flags.add(questionId); else flags.delete(questionId);
    await db.update(attempts).set({ flaggedQuestionIds: [...flags] }).where(eq(attempts.id, id));
    return c.json({ data: { saved: true } });
  });
});
examRoutes.post('/attempts/:id/submit', async c => {
  const row = await getDb().query.attempts.findFirst({ where: and(eq(attempts.id, c.req.param('id')), eq(attempts.userId, c.get('authUser').id)) });
  return row ? c.json({ data: output(await finish(row), true) }) : fail(c, 'NOT_FOUND', 'Attempt not found', 404);
});
examRoutes.get('/packages', async c => {
  const rows = await getDb().select().from(userPackages).where(eq(userPackages.userId, c.get('authUser').id));
  return c.json({ data: rows.map(row => ({ ...row, purchasedAt: row.purchasedAt.toISOString(), expiresAt: row.expiresAt.toISOString(), status: row.expiresAt.getTime() <= Date.now() ? 'expired' : row.status })) });
});
examRoutes.post('/packages/:id/purchase', async c => {
  const packageId = c.req.param('id'), userId = c.get('authUser').id;
  if (c.get('authUser').email.endsWith('@local.invalid')) return fail(c, 'ACCOUNT_REQUIRED', 'Register before purchasing packages', 403);
  return withLock(`wallet:${userId}`, async () => {
    const db = getDb(), pkg = await db.query.packages.findFirst({ where: eq(packages.id, packageId) });
    if (!pkg || !pkg.isPublished || pkg.isUpcoming) return fail(c, 'NOT_AVAILABLE', 'Package unavailable', 403);
    const ownedRows = await db.select().from(userPackages).where(and(eq(userPackages.packageId, packageId), eq(userPackages.userId, userId), eq(userPackages.status, 'active'))).orderBy(sql`${userPackages.purchasedAt} desc`);
    const existing = ownedRows.find(row => row.expiresAt.getTime() > Date.now() && row.attemptsUsed < row.maxAttempts);
    if (existing) return c.json({ data: existing });
    const playable = await db.select({ id: questions.id }).from(packageQuestions).innerJoin(questions, eq(packageQuestions.questionId, questions.id)).where(and(eq(packageQuestions.packageId, packageId), inArray(questions.status, ['approved', 'published']))).limit(1);
    if (!playable.length) return fail(c, 'NO_QUESTIONS', 'Package has no published questions', 409);
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user || user.points < pkg.pointsCost) return fail(c, 'INSUFFICIENT_POINTS', 'Insufficient points', 403);
    const now = new Date(), id = crypto.randomUUID();
    const access = { id, userId, packageId, purchasedAt: now, expiresAt: new Date(now.getTime() + pkg.accessDays * 86400000), attemptsUsed: 0, maxAttempts: pkg.maxAttempts, status: 'active' };
    await db.transaction(async tx => {
      await tx.insert(userPackages).values(access);
      if (pkg.pointsCost) {
        await tx.update(users).set({ points: sql`${users.points} - ${pkg.pointsCost}` }).where(eq(users.id, userId));
        await tx.insert(pointLedger).values({ id: crypto.randomUUID(), userId, type: 'package_purchase', pointsDelta: -pkg.pointsCost, balanceAfter: user.points - pkg.pointsCost, referenceId: packageId, description: `Akses paket ${pkg.title}`, createdAt: now, performedBy: 'system' });
      }
    });
    return c.json({ data: access }, 201);
  });
});
