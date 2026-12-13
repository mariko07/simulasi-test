import { zValidator } from '@hono/zod-validator';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { appSettings } from '../../db/schema';
import { requireAuth, requirePermission, type AuthEnv } from '../auth/middleware';

const brandingInput = z.object({
  // Image uploaded through /admin/uploads/branding-images; null means the built-in logo.
  logoUrl: z.string().regex(/^\/uploads\/branding\/[0-9a-f-]{36}\.(png|jpg|gif|webp)$/).nullable(),
  // Whether the "SimulasiTest" wordmark is shown next to the uploaded image.
  showText: z.boolean(),
});
type Branding = z.infer<typeof brandingInput>;
const defaultBranding: Branding = { logoUrl: null, showText: true };

export const publicSettingsRoutes = new Hono();
publicSettingsRoutes.get('/branding', async c => {
  const row = await getDb().query.appSettings.findFirst({ where: eq(appSettings.key, 'branding') });
  const stored = brandingInput.safeParse(row?.value);
  return c.json({ data: stored.success ? stored.data : defaultBranding });
});

export const adminSettingsRoutes = new Hono<AuthEnv>();
adminSettingsRoutes.put('/branding', requireAuth, requirePermission('settings:write'), zValidator('json', brandingInput, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request' } }, 400);
}), async c => {
  const value = c.req.valid('json'), updatedAt = new Date();
  await getDb().insert(appSettings).values({ key: 'branding', value, updatedAt }).onDuplicateKeyUpdate({ set: { value, updatedAt } });
  return c.json({ data: value });
});
