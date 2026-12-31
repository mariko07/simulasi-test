import { eq, inArray } from 'drizzle-orm';
import { INITIAL_PACKAGES } from '../../../frontend/src/services/mockData';
import { getDb, closeDatabase } from './client';
import { packageQuestions, packages, questions } from './schema';

if (process.env.NODE_ENV === 'production') throw new Error('Demo package seeder is disabled in production');

try {
  const db = getDb();
  let added = 0, linked = 0;
  for (const pkg of INITIAL_PACKAGES) {
    if (await db.query.packages.findFirst({ where: eq(packages.id, pkg.id) })) continue;
    const foundIds: string[] = [];
    for (const id of pkg.questionIds) if (await db.query.questions.findFirst({ where: eq(questions.id, id) })) foundIds.push(id);
    await db.transaction(async tx => {
      await tx.insert(packages).values({ id: pkg.id, categoryId: pkg.categoryId, slug: pkg.slug, title: pkg.title, description: pkg.description, pointsCost: pkg.pointsCost, durationMinutes: pkg.durationMinutes, totalQuestions: pkg.totalQuestions, accessDays: pkg.accessDays, maxAttempts: pkg.maxAttempts, isPublished: pkg.isPublished, isFeatured: pkg.isFeatured, isUpcoming: pkg.isUpcoming, sections: pkg.sections, syllabus: pkg.syllabus, sampleQuestion: pkg.sampleQuestion, reviewerName: pkg.reviewerName, reviewerRole: pkg.reviewerRole, tags: pkg.tags, scoring: {} });
      // Free packages may only hold free questions
      if (!pkg.pointsCost && foundIds.length) await tx.update(questions).set({ tier: 'free' }).where(inArray(questions.id, foundIds));
      if (foundIds.length) await tx.insert(packageQuestions).values(foundIds.map((questionId, position) => ({ packageId: pkg.id, questionId, position })));
    });
    added++; linked += foundIds.length;
  }
  console.log(`Package seed: ${added} packages, ${linked} question links added`);
} finally { await closeDatabase(); }
