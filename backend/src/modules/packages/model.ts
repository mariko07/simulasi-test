import { z } from 'zod';
import type { packages } from '../../db/schema';
import { tierRank, type Tier } from '../questions/model';

export const sectionSchema = z.object({ id: z.string().min(1).max(128), name: z.string().min(1).max(255), description: z.string().max(2000).optional(), questionCount: z.number().int().min(0), passingScore: z.number().int().min(0).optional() });
export const scoringSchema = z.object({ overallPassingScore: z.number().int().min(0).optional(), weightedCorrectThreshold: z.number().int().min(0).optional() }).default({});
export const packageInput = z.object({
  title: z.string().trim().min(3).max(255), slug: z.string().regex(/^[a-z0-9-]{3,255}$/), categoryId: z.string().min(2).max(64), description: z.string().max(20000).default(''),
  subcategoryId: z.string().max(64).nullable().optional(), isPremium: z.boolean().optional(),
  pointsCost: z.number().int().min(0), durationMinutes: z.number().int().min(1).max(600), totalQuestions: z.number().int().min(0).optional(), accessDays: z.number().int().min(1).max(365).default(30), maxAttempts: z.number().int().min(1).max(100).default(3),
  isPublished: z.boolean(), isFeatured: z.boolean().optional(), isUpcoming: z.boolean().optional(),
  sections: z.array(sectionSchema).min(1), syllabus: z.array(z.string()).default([]),
  sampleQuestion: z.object({ question: z.string(), options: z.array(z.string()), correct: z.string(), explanation: z.string() }).optional(),
  reviewerName: z.string().max(255).default(''), reviewerRole: z.string().max(255).default(''),
  questionIds: z.array(z.string().min(1).max(64)).max(500), tags: z.array(z.string()).default([]), scoring: scoringSchema,
}).superRefine((value, ctx) => {
  if (new Set(value.questionIds).size !== value.questionIds.length) ctx.addIssue({ code: 'custom', path: ['questionIds'], message: 'Duplicate question IDs' });
  if (value.isPublished && !value.isUpcoming && value.questionIds.length === 0) ctx.addIssue({ code: 'custom', path: ['questionIds'], message: 'Published package requires questions' });
});
export type PackageInput = z.infer<typeof packageInput>;
export type ExamSection = z.infer<typeof sectionSchema>;
export type ScoringRules = z.infer<typeof scoringSchema>;

export const packageTier = (pkg: { pointsCost: number; isPremium?: boolean }): Tier => pkg.pointsCost === 0 ? 'free' : pkg.isPremium ? 'premium' : 'paid';

// Returns why these questions cannot go into the package, or null when they can.
export function packageContentError(pkg: { pointsCost: number; isPremium?: boolean; subcategoryId?: string | null }, content: { tier: string; subcategoryId: string | null }[]) {
  if (pkg.isPremium && pkg.pointsCost === 0) return 'Paket premium harus punya harga poin.';
  const limit = tierRank(packageTier(pkg));
  const tooHigh = content.filter(question => tierRank(question.tier) > limit).length;
  if (tooHigh) return `${tooHigh} soal jenisnya lebih tinggi dari paket ini (gratis < berbayar < premium).`;
  const elsewhere = pkg.subcategoryId ? content.filter(question => question.subcategoryId !== pkg.subcategoryId).length : 0;
  return elsewhere ? `${elsewhere} soal bukan dari subkategori paket ini.` : null;
}

export function toPackage(row: typeof packages.$inferSelect, questionIds: string[], subcategoryName?: string) {
  return {
    id: row.id, title: row.title, slug: row.slug, categoryId: row.categoryId, description: row.description || '',
    subcategoryId: row.subcategoryId, subcategoryName, isPremium: row.isPremium,
    pointsCost: row.pointsCost, durationMinutes: row.durationMinutes, totalQuestions: row.totalQuestions,
    accessDays: row.accessDays, maxAttempts: row.maxAttempts, isPublished: row.isPublished, isFeatured: row.isFeatured,
    isFree: row.pointsCost === 0, isUpcoming: row.isUpcoming,
    sections: row.sections as ExamSection[], syllabus: (row.syllabus || []) as string[],
    sampleQuestion: row.sampleQuestion || undefined,
    reviewerName: row.reviewerName || '', reviewerRole: row.reviewerRole || '',
    questionIds, tags: (row.tags || []) as string[], scoring: (row.scoring || {}) as ScoringRules,
  };
}
