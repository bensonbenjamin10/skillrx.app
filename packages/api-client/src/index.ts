import { ApiError, TRACE_HEADER, routes, type ErrorCode, type Route } from '@skillrx/contracts';
import type { z } from 'zod';

/** A failed call, with the server's typed code and the trace id to quote in a support message. */
export class ApiCallError extends Error {
  constructor(
    readonly code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE',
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
  /** Per-call timeout. Default 15 s. */
  timeoutMs?: number;
}

type BodyOf<R> = R extends Route<z.ZodType, infer B> ? (B extends z.ZodType ? z.input<B> : undefined) : never;
type ResOf<R> = R extends Route<infer Res, z.ZodType | undefined> ? z.infer<Res> : never;

/** Calls one declared route and validates the response against its contract. Nothing untyped crosses the seam. */
export async function call<R extends Route<z.ZodType, z.ZodType | undefined>>(
  opts: ClientOptions,
  r: R,
  body?: BodyOf<R>,
): Promise<ResOf<R>> {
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
      signal: AbortSignal.timeout(opts.timeoutMs ?? 15_000),
    });
  } catch (e) {
    const timedOut = e instanceof Error && e.name === 'TimeoutError';
    throw new ApiCallError(timedOut ? 'TIMEOUT' : 'NETWORK', e instanceof Error ? e.message : 'network error', 0, null);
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
  return parsed.data as ResOf<R>;
}

type Routes = typeof routes;
type Method<R> = BodyOf<R> extends undefined ? () => Promise<ResOf<R>> : (body: BodyOf<R>) => Promise<ResOf<R>>;
export type SkillRxClient = { [C in keyof Routes]: { [N in keyof Routes[C]]: Method<Routes[C][N]> } };

/** The typed client: one method per declared route, built from the contracts, so a new route cannot be missing. */
export function createClient(opts: ClientOptions): SkillRxClient {
  const out: Record<string, Record<string, (body?: unknown) => Promise<unknown>>> = {};
  for (const [ctx, group] of Object.entries(routes)) {
    out[ctx] = {};
    for (const [name, r] of Object.entries(group as Record<string, Route<z.ZodType, z.ZodType | undefined>>))
      out[ctx][name] = (body?: unknown) => call(opts, r, body as never);
  }
  return out as unknown as SkillRxClient;
}
export { SessionManager, type SessionStore } from './session';
