import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException } from '@nestjs/common';
import type { ApiError, ErrorCode } from '@skillrx/contracts';
import type { FastifyReply } from 'fastify';
import { log } from './log';
import { currentTraceId } from './trace';

const STATUS: Record<ErrorCode, number> = {
  VALIDATION_FAILED: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  CONFLICT: 409,
  CODE_INVALID: 400,
  CODE_EXPIRED: 410,
  TERMS_OUTDATED: 409,
  CODE_DELAYED: 503,
  TOPIC_NOT_READ: 409,
  NOT_FOUND: 404,
  METER_LIMIT: 402,
  RATE_LIMITED: 429,
  RX_DAILY_LIMIT: 429,
  DEMO_LIMIT: 429,
  LABEL_LIMIT: 409,
  SAVED_LIMIT: 409,
  NOTES_LIMIT: 409,
  WATCH_LATER_LIMIT: 409,
  CARD_HELD_BACK: 409,
  VIDEO_NOT_READY: 409,
  VIDEO_NEEDS_UPDATE: 409,
  ACCOUNT_HAS_DUTIES: 409,
  ACCOUNT_DELETED: 410,
  ACCOUNT_CLOSING: 409,
  PLAN_CHANGED: 409,
  WEEKS_STALE: 409,
  NEEDS_SUBSCRIPTION: 402,
  PAYMENT_INVALID: 400,
  CHECKOUT_UNAVAILABLE: 503,
  STORE_PLAN_ACTIVE: 409,
  GRANTS_OFF: 403,
  DEPENDENCY_UNAVAILABLE: 503,
  INTERNAL: 500,
};

export interface Issue {
  path: string;
  message: string;
}

/** What the client shows beside the message (sign-in tries left, when a lockout ends, the demo's share). */
export interface ErrorDetails {
  triesLeft?: number;
  retryAfterSeconds?: number;
  left?: number;
  cap?: 'visitor' | 'shared';
}

/** The one error type services throw. The code is the contract; the message is for humans; `issues` name each problem's path. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly issues?: Issue[],
    readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

const fromHttp = (e: HttpException): ErrorCode => {
  const s = e.getStatus();
  if (s === 404) return 'NOT_FOUND';
  if (s === 401) return 'UNAUTHENTICATED';
  if (s === 403) return 'FORBIDDEN';
  if (s === 409) return 'CONFLICT';
  if (s === 429) return 'RATE_LIMITED';
  if (s >= 400 && s < 500) return 'VALIDATION_FAILED';
  if (s === 502 || s === 503 || s === 504) return 'DEPENDENCY_UNAVAILABLE';
  return 'INTERNAL';
};

/** Every failure leaves the API as an ApiError with a typed code and the trace id, and is logged with both. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<FastifyReply>();
    const code: ErrorCode =
      exception instanceof AppError ? exception.code : exception instanceof HttpException ? fromHttp(exception) : 'INTERNAL';
    const message = code === 'INTERNAL' ? 'Something went wrong' : exception instanceof Error ? exception.message : 'Error';
    const traceId = currentTraceId();
    if (code === 'INTERNAL') log.error(code, exception instanceof Error ? exception.message : String(exception), { stack: exception instanceof Error ? exception.stack : undefined });
    else log.warn(code, message);
    const issues = exception instanceof AppError && exception.issues?.length ? exception.issues : undefined;
    const details = exception instanceof AppError ? exception.details : undefined;
    const body: ApiError = { error: { code, message, traceId, ...(issues ? { issues } : {}), ...details } };
    if (details?.retryAfterSeconds) void reply.header('retry-after', String(details.retryAfterSeconds));
    // A failure is never cached: a route may have named itself cacheable (`@Header`) before it failed.
    void reply.header('cache-control', 'no-store');
    // Keep a framework 4xx's own status (413, 415, ...) while the code stays one of ours.
    const status = exception instanceof HttpException && code !== 'INTERNAL' ? exception.getStatus() : STATUS[code];
    void reply.status(status).send(body);
  }
}
