import { z } from 'zod';

/**
 * Every failure the API returns carries a typed code (CLAUDE.md §3 rule 8). Clients branch on `code`, never on
 * `message`. Add a code here before you throw it.
 */
export const ErrorCode = z.enum([
  'VALIDATION_FAILED',
  'NOT_FOUND',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'CONFLICT',
  'RATE_LIMITED',
  'DEPENDENCY_UNAVAILABLE',
  'INTERNAL',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const ApiError = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
    traceId: z.string(),
  }),
});
export type ApiError = z.infer<typeof ApiError>;

/** The header that carries the trace id on every request and response. */
export const TRACE_HEADER = 'x-trace-id';
