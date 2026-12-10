import { and, eq } from 'drizzle-orm';
import { INITIAL_CATEGORIES, INITIAL_QUESTIONS } from '../../../frontend/src/services/mockData';
import { getDb, closeDatabase } from './client';
import { categories, questions, subcategories } from './schema';
import { questionHash } from '../modules/questions/model';

if (process.env.NODE_ENV === 'production') throw new Error('Demo master data seeder is disabled in production');

const slugify = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 240);

try {
  const db = getDb();
  let addedCategories = 0, addedSubcategories = 0, addedQuestions = 0;
  for (const category of INITIAL_CATEGORIES) {
    if (!await db.query.categories.findFirst({ where: eq(categories.id, category.id) })) {
      await db.insert(categories).values({ id: category.id, slug: category.slug, name: category.name, tagline: category.tagline, description: category.description, available: category.available, imageUrl: category.imageUrl, display: { pastelBg: category.pastelBg, accentColor: category.accentColor, iconName: category.iconName, imageFallbackKeyword: category.imageFallbackKeyword }, subcategories: category.subcategories });
      addedCategories++;
    }
    for (const [position, name] of category.subcategories.entries()) {
      const slug = slugify(name) || `sub-${position + 1}`;
      if (!await db.query.subcategories.findFirst({ where: and(eq(subcategories.categoryId, category.id), eq(subcategories.slug, slug)) })) {
        await db.insert(subcategories).values({ id: crypto.randomUUID(), categoryId: category.id, name, slug, position });
        addedSubcategories++;
      }
    }
  }
  for (const question of INITIAL_QUESTIONS) {
    const hash = questionHash(question.categoryId, question.text, question);
    if (await db.query.questions.findFirst({ where: eq(questions.id, question.id) })) continue;
    if (await db.query.questions.findFirst({ where: and(eq(questions.categoryId, question.categoryId), eq(questions.sourceHash, hash)) })) continue;
    await db.insert(questions).values({ id: question.id, categoryId: question.categoryId, section: question.section, subTopic: question.subTopic, body: question.text, options: question.options.map(({ id, text, weight }) => ({ id, text, ...(weight === undefined ? {} : { weight }) })), sourceHash: hash, correctOptionId: question.correctOptionId, explanation: question.explanation, pointsCorrect: question.pointsCorrect, pointsWrong: question.pointsWrong, status: question.status, version: question.version, reviewerNotes: question.reviewerNotes, updatedAt: new Date(question.updatedAt) });
    addedQuestions++;
  }
  console.log(`Master seed: ${addedCategories} categories, ${addedSubcategories} subcategories, ${addedQuestions} questions added`);
} finally {
  await closeDatabase();
}
