import { z } from 'zod';

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().default(''),
  /** Railway sets this on deploy; shown by /v1/health. */
  RAILWAY_GIT_COMMIT_SHA: z.string().optional(),
});
export type Env = z.infer<typeof Env>;

/** Reads and validates the environment once, at boot. A missing key stops the process with its name. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = Env.safeParse(source);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid environment: ${keys}`);
  }
  return parsed.data;
}

export const ENV = Symbol('ENV');
