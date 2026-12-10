import { eq, sql } from 'drizzle-orm';
import { INITIAL_ARTICLES, TOP_UP_PLANS } from '../../../frontend/src/services/mockData';
import { getDb, closeDatabase } from './client';
import { getRedis, closeRedis } from '../cache/client';
import { articles, packageQuestions, packages, topUpPlans } from './schema';

if (process.env.NODE_ENV === 'production') throw new Error('Prototype content seeder is disabled in production');
try {
  const db = getDb(); let plans = 0, articleCount = 0, reconciled = 0;
  for (const plan of TOP_UP_PLANS) {
    if (await db.query.topUpPlans.findFirst({ where: eq(topUpPlans.id, plan.id) })) continue;
    await db.insert(topUpPlans).values({ id: plan.id, name: plan.name, rupiahPrice: plan.rupiahPrice, basePoints: plan.basePoints, bonusPoints: plan.bonusPoints, isPopular: !!plan.isPopular, badge: plan.badge });
    plans++;
  }
  for (const article of INITIAL_ARTICLES) {
    if (await db.query.articles.findFirst({ where: eq(articles.id, article.id) })) continue;
    await db.insert(articles).values({ id: article.id, slug: article.slug, title: article.title, summary: article.summary, content: article.content, category: article.category, readTimeMinutes: article.readTimeMinutes, publishedAt: article.publishedAt ? new Date(article.publishedAt) : null, author: article.author, tags: article.tags, metaTitle: article.metaTitle, metaDescription: article.metaDescription, imageUrl: article.imageUrl });
    articleCount++;
  }
  const counts = await db.select({ packageId: packageQuestions.packageId, count: sql<number>`count(*)` }).from(packageQuestions).groupBy(packageQuestions.packageId);
  const byId = new Map(counts.map(row => [row.packageId, Number(row.count)]));
  for (const pkg of await db.select().from(packages)) {
    const count = byId.get(pkg.id) || 0;
    if (pkg.totalQuestions !== count) { await db.update(packages).set({ totalQuestions: count }).where(eq(packages.id, pkg.id)); reconciled++; }
  }
  if (reconciled) await (await getRedis()).del('catalog:packages');
  console.log(`Business seed: ${plans} plans, ${articleCount} articles, ${reconciled} package counts reconciled`);
} finally { await closeDatabase(); await closeRedis(); }
