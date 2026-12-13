import { ApiError, TRACE_HEADER, fillPath, routes, type ErrorCode, type Route } from '@skillrx/contracts';
import type { z } from 'zod';

/** A failed call, with the server's typed code and the trace id to quote in a support message. */
export class ApiCallError extends Error {
  constructor(
    readonly code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE',
    message: string,
    readonly status: number,
    readonly traceId: string | null,
    /**
     * VALIDATION_FAILED on a structured body (a content import): each problem with its path. BAD_RESPONSE on a
     * response that broke its contract: where it broke (`badResponseIssues`: paths and the kind of fault, never a value).
     */
    readonly issues: ReadonlyArray<{ path: string; message: string }> = [],
    /** CODE_INVALID: tries left at the sign-in code ("2 tries left"); 0 means locked out for now. */
    readonly triesLeft: number | null = null,
    /** A lockout: seconds until the doctor may try again. */
    readonly retryAfterSeconds: number | null = null,
    /** DEMO_LIMIT (the website's Ask Rx demo): answers the visitor has left today, and whose share ran out. */
    readonly left: number | null = null,
    readonly cap: 'visitor' | 'shared' | null = null,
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
  /** Sent on every call: the web app's `x-skillrx-client: web` (contracts' CLIENT_HEADER). */
  headers?: Record<string, string>;
  /** `include` on the web, so the browser sends and keeps the httpOnly refresh cookie (path /v1/auth only). */
  credentials?: RequestCredentials;
  /** Told of each response that broke its contract. Default: one console warning, `BAD_RESPONSE` and the report. */
  onBadResponse?: (report: BadResponseReport) => void;
}

/** A response that did not match its contract: which route, and which fields. It carries no value from the response. */
export interface BadResponseReport {
  method: string;
  /** The route's path as declared (`/v1/topics/:slug`), not as filled. */
  path: string;
  status: number;
  traceId: string | null;
  issues: ReadonlyArray<{ path: string; message: string }>;
}

const MAX_ISSUES = 10;
/**
 * Where a response broke its contract, for a log a person can act on: each field's path (list positions as `[]`, so
 * a fault in every row is one line) and the kind of fault (zod's code, and the type the contract expects). Nothing
 * of what the server sent is copied: a response can hold a doctor's own words.
 */
export function badResponseIssues(error: z.ZodError): Array<{ path: string; message: string }> {
  const seen = new Set<string>();
  const out: Array<{ path: string; message: string }> = [];
  for (const issue of error.issues) {
    const path = issue.path.map((p) => (typeof p === 'number' ? '[]' : String(p))).join('.') || '(root)';
    const expected = 'expected' in issue && typeof issue.expected === 'string' ? `: expected ${issue.expected}` : '';
    const message = `${issue.code}${expected}`;
    if (seen.has(`${path} ${message}`)) continue;
    seen.add(`${path} ${message}`);
    if (out.length < MAX_ISSUES) out.push({ path, message });
  }
  return out;
}

type AnyRoute = Route<z.ZodType, z.ZodType | undefined, z.ZodType | undefined>;
type BodyOf<R> = R extends Route<z.ZodType, infer B, z.ZodType | undefined> ? (B extends z.ZodType ? z.input<B> : undefined) : never;
type ParamsOf<R> = R extends Route<z.ZodType, z.ZodType | undefined, infer P> ? (P extends z.ZodType ? z.input<P> : undefined) : never;
type ResOf<R> = R extends Route<infer Res, z.ZodType | undefined, z.ZodType | undefined> ? z.infer<Res> : never;

/** Calls one declared route and validates the response against its contract. Nothing untyped crosses the seam. */
export async function call<R extends AnyRoute>(
  opts: ClientOptions,
  r: R,
  body?: BodyOf<R>,
  params?: ParamsOf<R>,
): Promise<ResOf<R>> {
  const f = opts.fetch ?? fetch;
  const token = (await opts.getToken?.()) ?? null;
  let res: Response;
  try {
    res = await f(opts.baseUrl.replace(/\/$/, '') + fillPath(r.path, params as Record<string, string | number> | undefined), {
      method: r.method,
      headers: {
        accept: 'application/json',
        ...opts.headers,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      ...(opts.credentials ? { credentials: opts.credentials } : {}),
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
    if (err.success) {
      const e = err.data.error;
      throw new ApiCallError(e.code, e.message, res.status, e.traceId, e.issues ?? [], e.triesLeft ?? null, e.retryAfterSeconds ?? null, e.left ?? null, e.cap ?? null);
    }
    throw new ApiCallError('BAD_RESPONSE', `HTTP ${res.status}`, res.status, traceId);
  }
  const parsed = r.response.safeParse(json);
  if (!parsed.success) {
    const issues = badResponseIssues(parsed.error);
    const report: BadResponseReport = { method: r.method, path: r.path, status: res.status, traceId, issues };
    if (opts.onBadResponse) opts.onBadResponse(report);
    else console.warn('BAD_RESPONSE', JSON.stringify(report));
    throw new ApiCallError('BAD_RESPONSE', 'response did not match its contract', res.status, traceId, issues);
  }
  return parsed.data as ResOf<R>;
}

type Routes = typeof routes;
/** A route without path parameters takes its body (if any); one with them takes the parameters first. */
type Method<R> = ParamsOf<R> extends undefined
  ? BodyOf<R> extends undefined
    ? () => Promise<ResOf<R>>
    : (body: BodyOf<R>) => Promise<ResOf<R>>
  : BodyOf<R> extends undefined
    ? (params: ParamsOf<R>) => Promise<ResOf<R>>
    : (params: ParamsOf<R>, body: BodyOf<R>) => Promise<ResOf<R>>;
export type SkillRxClient = { [C in keyof Routes]: { [N in keyof Routes[C]]: Method<Routes[C][N]> } };

/** The typed client: one method per declared route, built from the contracts, so a new route cannot be missing. */
export function createClient(opts: ClientOptions): SkillRxClient {
  const out: Record<string, Record<string, (a?: unknown, b?: unknown) => Promise<unknown>>> = {};
  for (const [ctx, group] of Object.entries(routes)) {
    out[ctx] = {};
    for (const [name, r] of Object.entries(group as Record<string, AnyRoute>))
      out[ctx][name] = r.params
        ? (params?: unknown, body?: unknown) => call(opts, r, body as never, params as never)
        : (body?: unknown) => call(opts, r, body as never);
  }
  return out as unknown as SkillRxClient;
}
export { SessionManager, type SessionStore } from './session';
