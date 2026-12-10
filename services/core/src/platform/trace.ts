import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

const store = new AsyncLocalStorage<{ traceId: string }>();

/** Accepts a caller's trace id only if it looks like one; otherwise mints a new one. */
export function traceIdFrom(header: string | string[] | undefined): string {
  const v = Array.isArray(header) ? header[0] : header;
  return v && /^[A-Za-z0-9-]{8,64}$/.test(v) ? v : randomUUID();
}

export function runWithTrace<T>(traceId: string, fn: () => T): T {
  return store.run({ traceId }, fn);
}

/** The current request's or job's trace id. "untraced" means something ran outside a request or job: a bug. */
export function currentTraceId(): string {
  return store.getStore()?.traceId ?? 'untraced';
}
