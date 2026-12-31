import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { categories, packageQuestions, packages, questions, subcategories, userPackages, attempts } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { packageContentError, packageInput, toPackage, type PackageInput } from './model';
import { getRedis } from '../../cache/client';

async function allPackages() {
  const db = getDb();
  const [rows, links, subs] = await Promise.all([db.select().from(packages), db.select().from(packageQuestions), db.select().from(subcategories)]);
  return rows.map(row => toPackage(row, links.filter(link => link.packageId === row.id).sort((a, b) => a.position - b.position).map(link => link.questionId), subs.find(sub => sub.id === row.subcategoryId)?.name));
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
const missingReference = { code: 'INVALID_REFERENCE', message: 'Category or question not found' };
async function referenceError(input: PackageInput) {
  const db = getDb();
  if (!await db.query.categories.findFirst({ where: eq(categories.id, input.categoryId) })) return missingReference;
  if (input.subcategoryId) {
    const sub = await db.query.subcategories.findFirst({ where: eq(subcategories.id, input.subcategoryId) });
    if (sub?.categoryId !== input.categoryId) return { code: 'INVALID_SUBCATEGORY', message: 'Subkategori tidak ditemukan pada kategori ini' };
  }
  const found = input.questionIds.length ? await db.select({ status: questions.status, tier: questions.tier, subcategoryId: questions.subcategoryId }).from(questions).where(inArray(questions.id, input.questionIds)) : [];
  if (found.length !== input.questionIds.length || !found.every(question => ['approved', 'published'].includes(question.status))) return missingReference;
  const message = packageContentError(input, found);
  return message ? { code: 'PACKAGE_CONTENT', message } : null;
}
adminPackageRoutes.post('/', requirePermission('packages:write'), validate, async c => {
  const input = c.req.valid('json');
  const invalid = await referenceError(input);
  if (invalid) return c.json({ error: invalid }, 400);
  const id = crypto.randomUUID();
  await getDb().transaction(async tx => {
    await tx.insert(packages).values({ id, subcategoryId: input.subcategoryId, isPremium: input.isPremium, title: input.title, slug: input.slug, categoryId: input.categoryId, description: input.description, pointsCost: input.pointsCost, durationMinutes: input.durationMinutes, totalQuestions: input.questionIds.length, accessDays: input.accessDays, maxAttempts: input.maxAttempts, isPublished: input.isPublished, isFeatured: input.isFeatured, isUpcoming: input.isUpcoming, sections: input.sections, syllabus: input.syllabus, sampleQuestion: input.sampleQuestion, reviewerName: input.reviewerName, reviewerRole: input.reviewerRole, tags: input.tags, scoring: input.scoring });
    if (input.questionIds.length) await tx.insert(packageQuestions).values(input.questionIds.map((questionId, position) => ({ packageId: id, questionId, position })));
  });
  await (await getRedis()).del('catalog:packages');
  return c.json({ data: (await allPackages()).find(pkg => pkg.id === id) }, 201);
});
adminPackageRoutes.put('/:id', requirePermission('packages:write'), validate, async c => {
  const id = c.req.param('id');
  const previous = await getDb().query.packages.findFirst({ where: eq(packages.id, id) });
  if (!previous) return c.json({ error: { code: 'NOT_FOUND', message: 'Package not found' } }, 404);
  const body = c.req.valid('json');
  // Fields a caller leaves out keep their stored value.
  const input = { ...body, isPremium: body.isPremium ?? previous.isPremium, subcategoryId: body.subcategoryId === undefined ? previous.subcategoryId : body.subcategoryId };
  const invalid = await referenceError(input);
  if (invalid) return c.json({ error: invalid }, 400);
  await getDb().transaction(async tx => {
    await tx.update(packages).set({ subcategoryId: input.subcategoryId, isPremium: input.isPremium, title: input.title, slug: input.slug, categoryId: input.categoryId, description: input.description, pointsCost: input.pointsCost, durationMinutes: input.durationMinutes, totalQuestions: input.questionIds.length, accessDays: input.accessDays, maxAttempts: input.maxAttempts, isPublished: input.isPublished, isFeatured: input.isFeatured, isUpcoming: input.isUpcoming, sections: input.sections, syllabus: input.syllabus, sampleQuestion: input.sampleQuestion, reviewerName: input.reviewerName, reviewerRole: input.reviewerRole, tags: input.tags, scoring: input.scoring }).where(eq(packages.id, id));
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
