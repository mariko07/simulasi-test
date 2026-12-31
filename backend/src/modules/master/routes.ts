import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { eq } from 'drizzle-orm';
import { getDb } from '../../db/client';
import { categories, packages, subcategories } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { categoryInput, subcategoryInput } from './validation';

const validation = <T extends typeof categoryInput | typeof subcategoryInput>(schema: T) => zValidator('json', schema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: result.error.issues } }, 400);
});

async function listCategories() {
  const db = getDb();
  const [rows, subs, packageRows] = await Promise.all([db.select().from(categories), db.select().from(subcategories), db.select({ categoryId: packages.categoryId, isPublished: packages.isPublished }).from(packages)]);
  return rows.map(row => {
    const display = (row.display || {}) as Record<string, string>;
    return {
      id: row.id, name: row.name, slug: row.slug, tagline: row.tagline || '', description: row.description || '',
      available: row.available, imageUrl: row.imageUrl || undefined,
      pastelBg: display.pastelBg || '#E5F5ED', accentColor: display.accentColor || '#0F9E9A',
      iconName: display.iconName || 'BookOpen', imageFallbackKeyword: display.imageFallbackKeyword || row.slug,
      subcategories: subs.filter(sub => sub.categoryId === row.id).sort((a, b) => a.position - b.position).map(sub => sub.name),
      activePackageCount: packageRows.filter(pkg => pkg.categoryId === row.id && pkg.isPublished).length,
    };
  });
}

export const publicMasterRoutes = new Hono();
publicMasterRoutes.get('/categories', async c => c.json({ data: await listCategories() }));
publicMasterRoutes.get('/categories/:id', async c => {
  const category = (await listCategories()).find(item => item.id === c.req.param('id'));
  return category ? c.json({ data: category }) : c.json({ error: { code: 'NOT_FOUND', message: 'Category not found' } }, 404);
});

export const adminMasterRoutes = new Hono<AuthEnv>();
adminMasterRoutes.use('*', requireAuth);
adminMasterRoutes.get('/categories', requirePermission('questions:read'), async c => {
  const data = await listCategories();
  const subcategoryRows = await getDb().select().from(subcategories);
  return c.json({ data: { categories: data, subcategories: subcategoryRows } });
});
adminMasterRoutes.post('/categories', requirePermission('master:write'), validation(categoryInput), async c => {
  const input = c.req.valid('json');
  const id = input.id || crypto.randomUUID();
  if (await getDb().query.categories.findFirst({ where: eq(categories.slug, input.slug) })) return c.json({ error: { code: 'DUPLICATE_SLUG', message: 'Category slug already exists' } }, 409);
  await getDb().insert(categories).values({ id, name: input.name, slug: input.slug, tagline: input.tagline, description: input.description, available: input.available, imageUrl: input.imageUrl, display: { pastelBg: input.pastelBg, accentColor: input.accentColor, iconName: input.iconName, imageFallbackKeyword: input.imageFallbackKeyword }, subcategories: [] });
  return c.json({ data: (await listCategories()).find(item => item.id === id) }, 201);
});
adminMasterRoutes.put('/categories/:id', requirePermission('master:write'), validation(categoryInput), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.categories.findFirst({ where: eq(categories.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Category not found' } }, 404);
  const input = c.req.valid('json');
  const collision = await getDb().query.categories.findFirst({ where: eq(categories.slug, input.slug) });
  if (collision && collision.id !== id) return c.json({ error: { code: 'DUPLICATE_SLUG', message: 'Category slug already exists' } }, 409);
  await getDb().update(categories).set({ name: input.name, slug: input.slug, tagline: input.tagline, description: input.description, available: input.available, imageUrl: input.imageUrl, display: { pastelBg: input.pastelBg, accentColor: input.accentColor, iconName: input.iconName, imageFallbackKeyword: input.imageFallbackKeyword } }).where(eq(categories.id, id));
  return c.json({ data: (await listCategories()).find(item => item.id === id) });
});
adminMasterRoutes.delete('/categories/:id', requirePermission('master:write'), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.categories.findFirst({ where: eq(categories.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Category not found' } }, 404);
  const [questionsCount, packagesCount] = await Promise.all([
    getDb().query.questions.findFirst({ where: (table, { eq }) => eq(table.categoryId, id) }),
    getDb().query.packages.findFirst({ where: (table, { eq }) => eq(table.categoryId, id) }),
  ]);
  if (questionsCount || packagesCount) return c.json({ error: { code: 'CATEGORY_IN_USE', message: 'Category has questions or packages' } }, 409);
  await getDb().transaction(async tx => { await tx.delete(subcategories).where(eq(subcategories.categoryId, id)); await tx.delete(categories).where(eq(categories.id, id)); });
  return c.json({ data: { deleted: true } });
});
adminMasterRoutes.post('/categories/:id/subcategories', requirePermission('master:write'), validation(subcategoryInput), async c => {
  const categoryId = c.req.param('id');
  if (!await getDb().query.categories.findFirst({ where: eq(categories.id, categoryId) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Category not found' } }, 404);
  const input = c.req.valid('json');
  const existing = await getDb().select().from(subcategories).where(eq(subcategories.categoryId, categoryId));
  if (existing.some(sub => sub.slug === input.slug)) return c.json({ error: { code: 'DUPLICATE_SLUG', message: 'Subcategory slug already exists' } }, 409);
  const id = crypto.randomUUID();
  await getDb().insert(subcategories).values({ id, categoryId, ...input });
  return c.json({ data: { id, categoryId, ...input } }, 201);
});
adminMasterRoutes.put('/subcategories/:id', requirePermission('master:write'), validation(subcategoryInput), async c => {
  const id = c.req.param('id');
  const existing = await getDb().query.subcategories.findFirst({ where: eq(subcategories.id, id) });
  if (!existing) return c.json({ error: { code: 'NOT_FOUND', message: 'Subcategory not found' } }, 404);
  const input = c.req.valid('json');
  const siblings = await getDb().select().from(subcategories).where(eq(subcategories.categoryId, existing.categoryId));
  if (siblings.some(sub => sub.id !== id && sub.slug === input.slug)) return c.json({ error: { code: 'DUPLICATE_SLUG', message: 'Subcategory slug already exists' } }, 409);
  await getDb().update(subcategories).set(input).where(eq(subcategories.id, id));
  return c.json({ data: { id, categoryId: existing.categoryId, ...input } });
});
adminMasterRoutes.delete('/subcategories/:id', requirePermission('master:write'), async c => {
  const id = c.req.param('id');
  if (!await getDb().query.subcategories.findFirst({ where: eq(subcategories.id, id) })) return c.json({ error: { code: 'NOT_FOUND', message: 'Subcategory not found' } }, 404);
  if (await getDb().query.questions.findFirst({ where: (table, { eq }) => eq(table.subcategoryId, id) })) return c.json({ error: { code: 'SUBCATEGORY_IN_USE', message: 'Subcategory has questions' } }, 409);
  if (await getDb().query.packages.findFirst({ where: (table, { eq }) => eq(table.subcategoryId, id) })) return c.json({ error: { code: 'SUBCATEGORY_IN_USE', message: 'Subcategory has packages' } }, 409);
  await getDb().delete(subcategories).where(eq(subcategories.id, id));
  return c.json({ data: { deleted: true } });
});
