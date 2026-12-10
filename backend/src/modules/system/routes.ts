import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';

export const systemRoutes = new Hono();

const pingSchema = z.object({ message: z.string().trim().min(1).max(200) });

systemRoutes.post('/echo', zValidator('json', pingSchema, (result, c) => {
  if (!result.success) return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: z.flattenError(result.error) } }, 400);
}), c => c.json({ data: c.req.valid('json') }));
