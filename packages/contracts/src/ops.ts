import { z } from 'zod';
import { route } from './route';

/** Health: the API is up, and whether it can reach its database. Used by Railway and by the clients' status line. */
export const HealthResponse = z.object({
  status: z.enum(['ok', 'degraded']),
  database: z.enum(['up', 'down']),
  version: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponse>;

export const opsRoutes = {
  health: route({ method: 'GET', path: '/v1/health', response: HealthResponse }),
} as const;
