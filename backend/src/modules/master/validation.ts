import { z } from 'zod';

export const categoryInput = z.object({
  id: z.string().regex(/^[a-z0-9_-]{2,64}$/).optional(),
  name: z.string().trim().min(2).max(255),
  slug: z.string().regex(/^[a-z0-9-]{2,128}$/),
  tagline: z.string().max(2000).default(''),
  description: z.string().max(10000).default(''),
  available: z.boolean().default(true),
  imageUrl: z.url().max(2000).nullable().optional(),
  pastelBg: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#E5F5ED'),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0F9E9A'),
  iconName: z.string().max(64).default('BookOpen'),
  imageFallbackKeyword: z.string().max(128).default('test'),
});

export const subcategoryInput = z.object({
  name: z.string().trim().min(2).max(255),
  slug: z.string().regex(/^[a-z0-9-]{2,255}$/),
  position: z.number().int().min(0).default(0),
});
