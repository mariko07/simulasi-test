import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { categories, packageQuestions, packages, questions, userPackages, attempts } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { packageInput, toPackage } from './model';
import { getRedis } from '../../cache/client';

async function allPackages() {
  const db = getDb();
  const [rows, links] = await Promise.all([db.select().from(packages), db.select().from(packageQuestions)]);
  return rows.map(row => toPackage(row, links.filter(link => link.packageId === row.id).sort((a, b) => a.position - b.position).map(link => link.questionId)));
}
function publicPackage(pkg: Awaited<ReturnType<typeof allPackages>>[number]) {
  return { ...pkg, sampleQuestion: pkg.sampleQuestion && typeof pkg.sampleQuestion === 'object' ? { ...(pkg.sampleQuestion as { question: string; options: string[] }), correct: '', explanation: 'Pembahasan tersedia setelah ujian selesai.' } : undefined };
}
export const publicPackageRoutes = new Hono();
publicPackageRoutes.get('/packages', async c => {
  const redis = await getRedis();
  const cached = await redis.get('catalog:packages');
  if (cached) return c.json({ data: JSON.parse(cached) });
  const data = (await allPackages()).filter(pkg => pkg.isPublished).map(publicPackage);
  await redis.set('catalog:packages', JSON.stringify(data), { EX: 60 });
  return c.json({ data });
});
publicPackageRoutes.get('/packages/:id', async c => {
  const found = (await allPackages()).find(pkg => pkg.id === c.req.param('id') && pkg.isPublished);
  return found ? c.json({ data: publicPackage(found) }) : c.json({ error: { code: 'NOT_FOUND', message: 'Package not found' } }, 404);
});

export const adminPackageRoutes = new Hono<AuthEnv>();
adminPackageRoutes.use('*', requireAuth);
adminPackageRoutes.get('/', requirePermission('packages:read'), async c => c.json({ data: await allPackages() }));
const validate = zValidator('json', packageInput, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid package', details: z.flattenError(result.error) } }, 400);
});
async function referencesValid(categoryId: string, ids: string[]) {
  const db = getDb();
  if (!await db.query.categories.findFirst({ where: eq(categories.id, categoryId) })) return false;
  if (!ids.length) return true;
  const found = await db.select({ id: questions.id, categoryId: questions.categoryId, status: questions.status }).from(questions).where(inArray(questions.id, ids));
  return found.length === ids.length && found.every(question => ['approved', 'published'].includes(question.status));
}
adminPackageRoutes.post('/', requirePermission('packages:write'), validate, async c => {
  const input = c.req.valid('json');
  if (!await referencesValid(input.categoryId, input.questionIds)) return c.json({ error: { code: 'INVALID_REFERENCE', message: 'Category or question not found' } }, 400);
  const id = crypto.randomUUID();
  await getDb().transaction(async tx => {
    await tx.insert(packages).values({ id, title: input.title, slug: input.slug, categoryId: input.categoryId, description: input.description, pointsCost: input.pointsCost, durationMinutes: input.durationMinutes, totalQuestions: input.questionIds.length, accessDays: input.accessDays, maxAttempts: input.maxAttempts, isPublished: input.isPublished, isFeatured: input.isFeatured, isUpcoming: input.isUpcoming, sections: input.sections, syllabus: input.syllabus, sampleQuestion: input.sampleQuestion, reviewerName: input.reviewerName, reviewerRole: input.reviewerRole, tags: input.tags, scoring: input.scoring });
    if (input.questionIds.length) await tx.insert(packageQuestions).values(input.questionIds.map((questionId, position) => ({ packageId: id, questionId, position })));
  });
  await (await getRedis()).del('catalog:packages');
  return c.json({ data: (await allPackages()).find(pkg => pkg.id === id) }, 201);
});
adminPackageRoutes.put('/:id', requirePermission('packages:write'), validate, async c => {
  const id = c.req.param('id');
  if (!await getDb().query.packages.findFirst({ where: eq(packages.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Package not found' } }, 404);
  const input = c.req.valid('json');
  if (!await referencesValid(input.categoryId, input.questionIds)) return c.json({ error: { code: 'INVALID_REFERENCE', message: 'Category or question not found' } }, 400);
  await getDb().transaction(async tx => {
    await tx.update(packages).set({ title: input.title, slug: input.slug, categoryId: input.categoryId, description: input.description, pointsCost: input.pointsCost, durationMinutes: input.durationMinutes, totalQuestions: input.questionIds.length, accessDays: input.accessDays, maxAttempts: input.maxAttempts, isPublished: input.isPublished, isFeatured: input.isFeatured, isUpcoming: input.isUpcoming, sections: input.sections, syllabus: input.syllabus, sampleQuestion: input.sampleQuestion, reviewerName: input.reviewerName, reviewerRole: input.reviewerRole, tags: input.tags, scoring: input.scoring }).where(eq(packages.id, id));
    await tx.delete(packageQuestions).where(eq(packageQuestions.packageId, id));
    if (input.questionIds.length) await tx.insert(packageQuestions).values(input.questionIds.map((questionId, position) => ({ packageId: id, questionId, position })));
  });
  await (await getRedis()).del('catalog:packages');
  return c.json({ data: (await allPackages()).find(pkg => pkg.id === id) });
});
adminPackageRoutes.delete('/:id', requirePermission('packages:write'), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.packages.findFirst({ where: eq(packages.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Package not found' } }, 404);
  if (await getDb().query.userPackages.findFirst({ where: eq(userPackages.packageId, id) }) || await getDb().query.attempts.findFirst({ where: eq(attempts.packageId, id) })) return c.json({ error: { code: 'PACKAGE_IN_USE', message: 'Package has access or attempts' } }, 409);
  await getDb().transaction(async tx => { await tx.delete(packageQuestions).where(eq(packageQuestions.packageId, id)); await tx.delete(packages).where(eq(packages.id, id)); });
  await (await getRedis()).del('catalog:packages');
  return c.json({ data: { deleted: true } });
});
