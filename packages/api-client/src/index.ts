import { ApiError, TRACE_HEADER, routes, type ErrorCode, type Route } from '@skillrx/contracts';
import type { z } from 'zod';

/** A failed call, with the server's typed code and the trace id to quote in a support message. */
export class ApiCallError extends Error {
  constructor(
    readonly code: ErrorCode | 'NETWORK' | 'BAD_RESPONSE',
    message: string,
    readonly status: number,
    readonly traceId: string | null,
  ) {
    super(message);
    this.name = 'ApiCallError';
  }
}

export interface ClientOptions {
  baseUrl: string;
  /** Returns the current access token, if signed in. */
  getToken?: () => string | null | Promise<string | null>;
  fetch?: typeof fetch;
}

/** Calls one declared route and validates the response against its contract. Nothing untyped crosses the seam. */
export async function call<Res extends z.ZodType, Body extends z.ZodType | undefined>(
  opts: ClientOptions,
  r: Route<Res, Body>,
  body?: Body extends z.ZodType ? z.infer<Body> : never,
): Promise<z.infer<Res>> {
  const f = opts.fetch ?? fetch;
  const token = (await opts.getToken?.()) ?? null;
  let res: Response;
  try {
    res = await f(opts.baseUrl.replace(/\/$/, '') + r.path, {
      method: r.method,
      headers: {
        accept: 'application/json',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw new ApiCallError('NETWORK', e instanceof Error ? e.message : 'network error', 0, null);
  }
  const traceId = res.headers.get(TRACE_HEADER);
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = ApiError.safeParse(json);
    if (err.success) throw new ApiCallError(err.data.error.code, err.data.error.message, res.status, err.data.error.traceId);
    throw new ApiCallError('BAD_RESPONSE', `HTTP ${res.status}`, res.status, traceId);
  }
  const parsed = r.response.safeParse(json);
  if (!parsed.success) throw new ApiCallError('BAD_RESPONSE', 'response did not match its contract', res.status, traceId);
  return parsed.data;
}

/** The typed client. One method per declared route. */
export function createClient(opts: ClientOptions) {
  return {
    ops: {
      health: () => call(opts, routes.ops.health),
    },
  };
}
export type SkillRxClient = ReturnType<typeof createClient>;
