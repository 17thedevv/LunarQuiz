import { z } from 'zod';

export const account = z.object({
  id: z.uuid(),
  displayName: z.string().min(1).max(100).nullable(),
  createdAt: z.number().int().nonnegative(),
});

export const accountResponse = z.object({
  ok: z.literal(true),
  data: z.object({ account, csrf: z.string().regex(/^[a-f0-9]{64}$/) }),
});

export const authConfigResponse = z.object({
  ok: z.literal(true),
  data: z.object({ provider: z.enum(['google', 'local']).nullable() }),
});
