import type { z } from 'zod';
import { AppError, type Issue } from './errors';

/** zod issues as the wire's `{ path, message }`, paths dotted ("blocks.3.content"). */
export const issuesOf = (e: z.ZodError): Issue[] => e.issues.map((i) => ({ path: i.path.map(String).join('.') || 'body', message: i.message }));

const MAX_LISTED = 50;

/**
 * Validates a request body against its contract schema. A bad body is VALIDATION_FAILED, naming the fields in the
 * message and listing each problem with its path in `issues`.
 */
export function parseBody<S extends z.ZodType>(schema: S | undefined, body: unknown): z.infer<S> {
  if (!schema) throw new AppError('INTERNAL', 'route has no body schema');
  const r = schema.safeParse(body);
  if (r.success) return r.data;
  const issues = issuesOf(r.error);
  const msg = issues.slice(0, 10).map((i) => `${i.path}: ${i.message}`).join('; ') + (issues.length > 10 ? `; and ${issues.length - 10} more` : '');
  throw new AppError('VALIDATION_FAILED', msg, issues.slice(0, MAX_LISTED));
}

/** Validates path parameters against the route's `params`. A malformed one is NOT_FOUND: no such thing exists. */
export function parseParams<S extends z.ZodType>(schema: S | undefined, params: unknown): z.infer<S> {
  if (!schema) throw new AppError('INTERNAL', 'route has no params schema');
  const r = schema.safeParse(params);
  if (r.success) return r.data;
  throw new AppError('NOT_FOUND', 'Not found.');
}
