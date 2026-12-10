import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Hono } from 'hono';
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

const questionImageDir = () => resolve(loadEnv().UPLOAD_DIR, 'questions');

export const adminUploadRoutes = new Hono<AuthEnv>();
adminUploadRoutes.use('*', requireAuth, requirePermission('questions:write'));

adminUploadRoutes.post('/images', async c => {
  if (!await allowRateAttempt('image-upload', c.get('authUser').id, 60, 600)) return c.json({ error: { code: 'RATE_LIMITED', message: 'Too many uploads' } }, 429);
  if (Number(c.req.header('Content-Length') || 0) > MAX_IMAGE_BYTES + 64 * 1024) return c.json({ error: { code: 'FILE_TOO_LARGE', message: 'Image must be 2 MB or less' } }, 413);
  const file = (await c.req.formData()).get('file');
  if (!(file instanceof File) || file.size === 0) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Image file is required' } }, 400);
  if (file.size > MAX_IMAGE_BYTES) return c.json({ error: { code: 'FILE_TOO_LARGE', message: 'Image must be 2 MB or less' } }, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) return c.json({ error: { code: 'INVALID_IMAGE', message: 'Only PNG, JPG, GIF, or WEBP images are allowed' } }, 400);
  const name = `${crypto.randomUUID()}.${extension}`;
  const dir = questionImageDir();
  await mkdir(dir, { recursive: true });
  await Bun.write(join(dir, name), bytes);
  return c.json({ data: { url: `/uploads/questions/${name}` } }, 201);
});

// Public so the exam room can show images. Names are random UUIDs, so files cannot be listed or guessed.
export const publicUploadRoutes = new Hono();

publicUploadRoutes.get('/questions/:name', async c => {
  const name = c.req.param('name');
  if (!storedName.test(name)) return c.json({ error: { code: 'NOT_FOUND', message: 'Image not found' } }, 404);
  const file = Bun.file(join(questionImageDir(), name));
  if (!await file.exists()) return c.json({ error: { code: 'NOT_FOUND', message: 'Image not found' } }, 404);
  return new Response(file, { headers: {
    'Content-Type': contentTypes[name.split('.').pop() as Extension],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    // The frontend runs on another origin (port 3000), so allow it to embed the image.
    'Cross-Origin-Resource-Policy': 'cross-origin',
  } });
});
