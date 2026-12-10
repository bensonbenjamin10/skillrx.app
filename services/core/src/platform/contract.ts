import type { z } from 'zod';
import { AppError } from './errors';

/** Validates a request body against its contract schema. A bad body is VALIDATION_FAILED, naming the fields. */
export function parseBody<S extends z.ZodType>(schema: S | undefined, body: unknown): z.infer<S> {
  if (!schema) throw new AppError('INTERNAL', 'route has no body schema');
  const r = schema.safeParse(body);
  if (r.success) return r.data;
  const msg = r.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ');
  throw new AppError('VALIDATION_FAILED', msg);
}
