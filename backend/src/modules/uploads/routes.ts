import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Hono, type Context } from 'hono';
import { loadEnv } from '../../config/env';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';
import { allowRateAttempt } from '../auth/rate-limit';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const contentTypes = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' } as const;
type Extension = keyof typeof contentTypes;
const storedName = /^[0-9a-f-]{36}\.(png|jpg|gif|webp)$/;

// Identifies the image type from its first bytes instead of trusting the file name or the
// browser-supplied MIME type. SVG is deliberately unsupported because it can carry scripts.
export function detectImageType(bytes: Uint8Array): Extension | null {
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (starts(0xff, 0xd8, 0xff)) return 'jpg';
  if (starts(0x47, 0x49, 0x46, 0x38)) return 'gif';
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'webp';
  return null;
}

// questions, articles (header images), payment (QRIS codes), and branding (site logo) are public; proofs (transfer receipts) are served only through the payment routes.
export type ImageFolder = 'questions' | 'articles' | 'payment' | 'branding' | 'proofs';
export const imageDir = (folder: ImageFolder) => resolve(loadEnv().UPLOAD_DIR, folder);
export const isStoredImageName = (name: string) => storedName.test(name);

const imageError = (c: Context, status: 400 | 413, code: string, message: string) => c.json({ error: { code, message } }, status);

// Reads the multipart "file" field, checks its size and real type, and stores it under a random name.
// Returns the stored file name, or an error response to send back as is.
export async function receiveImage(c: Context, folder: ImageFolder): Promise<{ name: string } | Response> {
  if (Number(c.req.header('Content-Length') || 0) > MAX_IMAGE_BYTES + 64 * 1024) return imageError(c, 413, 'FILE_TOO_LARGE', 'Image must be 2 MB or less');
  const file = (await c.req.formData()).get('file');
  if (!(file instanceof File) || file.size === 0) return imageError(c, 400, 'VALIDATION_ERROR', 'Image file is required');
  if (file.size > MAX_IMAGE_BYTES) return imageError(c, 413, 'FILE_TOO_LARGE', 'Image must be 2 MB or less');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) return imageError(c, 400, 'INVALID_IMAGE', 'Only PNG, JPG, GIF, or WEBP images are allowed');
  const name = `${crypto.randomUUID()}.${extension}`;
  const dir = imageDir(folder);
  await mkdir(dir, { recursive: true });
  await Bun.write(join(dir, name), bytes);
  return { name };
}

// Returns the stored image, or null when the name is malformed or the file is missing.
export async function imageResponse(folder: ImageFolder, name: string, cacheControl: string) {
  if (!storedName.test(name)) return null;
  const file = Bun.file(join(imageDir(folder), name));
  if (!await file.exists()) return null;
  return new Response(file, { headers: {
    'Content-Type': contentTypes[name.split('.').pop() as Extension],
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    // The frontend runs on another origin (port 3000) in development, so allow it to embed the image.
    'Cross-Origin-Resource-Policy': 'cross-origin',
  } });
}

export const adminUploadRoutes = new Hono<AuthEnv>();

adminUploadRoutes.post('/images', requireAuth, requirePermission('questions:write'), async c => {
  if (!await allowRateAttempt('image-upload', c.get('authUser').id, 60, 600)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many uploads' } }, 429);
  const saved = await receiveImage(c, 'questions');
  return saved instanceof Response ? saved : c.json({ data: { url: `/uploads/questions/${saved.name}` } }, 201);
});

adminUploadRoutes.post('/article-images', requireAuth, requirePermission('articles:write'), async c => {
  if (!await allowRateAttempt('image-upload', c.get('authUser').id, 60, 600)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many uploads' } }, 429);
  const saved = await receiveImage(c, 'articles');
  return saved instanceof Response ? saved : c.json({ data: { url: `/uploads/articles/${saved.name}` } }, 201);
});

adminUploadRoutes.post('/payment-images', requireAuth, requirePermission('settings:write'), async c => {
  if (!await allowRateAttempt('image-upload', c.get('authUser').id, 60, 600)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many uploads' } }, 429);
  const saved = await receiveImage(c, 'payment');
  return saved instanceof Response ? saved : c.json({ data: { url: `/uploads/payment/${saved.name}` } }, 201);
});

adminUploadRoutes.post('/branding-images', requireAuth, requirePermission('settings:write'), async c => {
  if (!await allowRateAttempt('image-upload', c.get('authUser').id, 60, 600)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many uploads' } }, 429);
  const saved = await receiveImage(c, 'branding');
  return saved instanceof Response ? saved : c.json({ data: { url: `/uploads/branding/${saved.name}` } }, 201);
});

// Public so the exam room and the top up page can show them. Names are random UUIDs, so files cannot be listed or guessed.
export const publicUploadRoutes = new Hono();
const notFound = { error: { code: 'NOT_FOUND', message: 'Image not found' } };

for (const folder of ['questions', 'articles', 'payment', 'branding'] as const) {
  publicUploadRoutes.get(`/${folder}/:name`, async c => (await imageResponse(folder, c.req.param('name'), 'public, max-age=31536000, immutable')) ?? c.json(notFound, 404));
}
