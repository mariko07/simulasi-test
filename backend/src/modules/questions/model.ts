import { createHash } from 'node:crypto';
import { z } from 'zod';
import type { questions } from '../../db/schema';

// Image uploaded through /admin/uploads/images, stored as a path relative to the API base.
export const uploadedImagePath = /^\/uploads\/questions\/[0-9a-f-]{36}\.(png|jpg|gif|webp)$/;
// Either an uploaded image path or an external http(s) URL.
export const imageRef = z.union([z.string().regex(uploadedImagePath), z.url({ protocol: /^https?$/ }).max(2000)]);
export const optionId = z.enum(['A', 'B', 'C', 'D', 'E']);
export const optionSchema = z.object({ id: optionId, text: z.string().trim().max(2000), imageUrl: imageRef.nullable().optional(), weight: z.number().int().min(0).max(1000).optional() });
// Ordered from least to most exclusive; a package may only hold questions up to its own tier.
export const tiers = ['free', 'paid', 'premium'] as const;
export type Tier = typeof tiers[number];
export const tierRank = (tier: string) => tiers.indexOf(tier as Tier);
export const tierSchema = z.enum(tiers);
export const questionInput = z.object({
  tier: tierSchema.optional(),
  categoryId: z.string().min(2).max(64), subcategoryId: z.string().max(64).nullable().optional(),
  section: z.string().trim().min(1).max(128), subTopic: z.string().trim().min(1).max(255),
  text: z.string().trim().min(5).max(20000), imageUrl: imageRef.nullable().optional(),
  options: z.array(optionSchema).length(5), correctOptionId: optionId,
  explanation: z.string().trim().min(1).max(20000),
  pointsCorrect: z.number().int().min(0).max(1000), pointsWrong: z.number().int().min(0).max(1000).default(0),
  status: z.enum(['draft', 'in_review', 'approved', 'published', 'archived']).default('draft'),
  reviewerNotes: z.string().max(10000).nullable().optional(),
}).superRefine((value, ctx) => {
  if (value.options.map(option => option.id).join('') !== 'ABCDE') ctx.addIssue({ code: 'custom', message: 'Options must be A through E in order', path: ['options'] });
  if (value.options.some(option => option.weight !== undefined) && value.options.some(option => option.weight === undefined)) ctx.addIssue({ code: 'custom', message: 'All option weights must be provided when using weighted scores', path: ['options'] });
  value.options.forEach((option, index) => {
    if (!option.text && !option.imageUrl) ctx.addIssue({ code: 'custom', message: `Option ${option.id} needs text or an image`, path: ['options', index, 'text'] });
  });
});
export type QuestionInput = z.infer<typeof questionInput>;

// TKP has no single correct answer: every option carries its own score from 1 to 5. The label on the
// question ("[TKP • Pelayanan Publik]") wins over the section chosen for the whole import.
export function isTkp(question: { section: string; subTopic: string }) {
  const code = /\b(TWK|TIU|TKP)\b/i;
  return (question.subTopic.match(code) ?? question.section.match(code))?.[1].toUpperCase() === 'TKP';
}

// Returns null unless all five options are scored 1-5. The key column is still required by the
// database, so it holds the highest scored option.
export function tkpScoring(options: { id: z.infer<typeof optionId>; weight?: number }[], key?: string) {
  if (options.length !== 5 || !options.every(option => Number.isInteger(option.weight) && option.weight! >= 1 && option.weight! <= 5)) return null;
  const best = Math.max(...options.map(option => option.weight!));
  const top = options.find(option => option.id === key && option.weight === best) ?? options.find(option => option.weight === best)!;
  return { correctOptionId: top.id, pointsCorrect: best };
}

const normalize =(value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();

// Duplicate key for a question. Options and images are part of it, so figural questions that share
// the same wording ("Gambar pertama berubah menjadi...") but use different pictures are distinct.
// Without them (e.g. hashing a stored body only) the key falls back to the question text.
export function questionHash(categoryId: string, text: string, content?: { imageUrl?: string | null; options?: { text: string; imageUrl?: string | null }[] }) {
  const parts = [categoryId, normalize(text)];
  if (content) {
    parts.push(content.imageUrl || '');
    for (const option of content.options ?? []) parts.push(`${normalize(option.text)}|${option.imageUrl || ''}`);
  }
  return createHash('sha256').update(parts.join('\n')).digest('hex');
}

export function toQuestion(row: typeof questions.$inferSelect) {
  const options = row.options as { id: 'A' | 'B' | 'C' | 'D' | 'E'; text: string; imageUrl?: string | null; weight?: number }[];
  return {
    id: row.id, categoryId: row.categoryId, subcategoryId: row.subcategoryId,
    section: row.section, subTopic: row.subTopic || '', text: row.body, imageUrl: row.imageUrl,
    options: options.map(option => ({ ...option, isCorrect: option.id === row.correctOptionId })),
    correctOptionId: row.correctOptionId, explanation: row.explanation || '',
    pointsCorrect: row.pointsCorrect, pointsWrong: row.pointsWrong,
    tier: row.tier, status: row.status, version: row.version, reviewerNotes: row.reviewerNotes,
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
  };
}
