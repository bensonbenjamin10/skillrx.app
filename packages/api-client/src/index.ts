import { ApiError, TRACE_HEADER, fillPath, fillQuery, routes, type ErrorCode, type Route } from '@skillrx/contracts';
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
  /** Per-try timeout, covering the body as well as the headers. Default 15 s. */
  timeoutMs?: number;
  /**
   * Extra tries for a read (GET) that got no answer, timed out, or whose 2xx body was cut off. Default 2, after waits
   * of `retryDelaysMs`. Writes are never retried here: a repeat could do the thing twice.
   */
  readRetries?: number;
  /** Waits before each extra try. Default 0.5 s, then 1.5 s. */
  retryDelaysMs?: readonly number[];
  /**
   * The most a read waits in all, tries and waits together. Default 30 s: a later try gets only what is left (and is
   * not started with under 2 s left), so a read never waits much past 30 s, against 15 s with one try.
   */
  readDeadlineMs?: number;
  /** Told of each extra try, before its wait: the route, the try about to start, and why the last one failed. */
  onRetry?: (retry: { method: string; path: string; nextTry: number; reason: 'NETWORK' | 'TIMEOUT' | 'CUT_BODY' }) => void;
  /**
   * Told once per call, when it ends, whether the server was heard on its last try: true when that try got an answer (any
   * status, or headers whose body was then lost), false when it got none. Not told per try, so a read that a retry
   * recovers never says offline (RCA build 4: the app's offline strip flashed on each failed try). A host that infers
   * the network from its calls listens here. A device with no connection hears this after the retry waits (about 2 s); a
   * link that hangs, after the read's deadline (up to 30 s).
   */
  onNetwork?: (heard: boolean) => void;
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
  /** False: the body was not JSON at all (an error page from the host, an empty body). */
  json: boolean;
  issues: ReadonlyArray<{ path: string; message: string }>;
}

const MAX_ISSUES = 10;
/** A field's name as a contract writes it. Anything else in a path is a key the server sent (a record's key). */
const FIELD = /^[A-Za-z_$][\w$]{0,39}$/;
interface LooseIssue {
  code?: string;
  path: ReadonlyArray<PropertyKey>;
  expected?: unknown;
  format?: unknown;
  origin?: unknown;
  errors?: unknown;
}
/** What the contract wanted there, from the contract alone: the type, the format, or what was too big or too small. */
function wanted(i: LooseIssue): string {
  if (i.code === 'invalid_type' && typeof i.expected === 'string') return `: expected ${i.expected}`;
  if (i.code === 'invalid_format' && typeof i.format === 'string') return `: ${i.format}`;
  if ((i.code === 'too_big' || i.code === 'too_small') && typeof i.origin === 'string') return `: ${i.origin}`;
  return '';
}
/**
 * Where a response broke its contract, for a log a person can act on: each field's path and the kind of fault (zod's
 * code, and what the contract wanted). List positions are `[]`, so a fault in every row is one line. A key that is
 * not a field's name (a record's key, which the server sent) is `{}`. A fault inside a union is named by the member
 * that came closest. At most ten. Nothing of what the server sent is copied, neither a value nor zod's own message:
 * a response can hold a doctor's own words.
 */
export function badResponseIssues(error: { issues: ReadonlyArray<LooseIssue> }): Array<{ path: string; message: string }> {
  const seen = new Set<string>();
  const out: Array<{ path: string; message: string }> = [];
  const walk = (issues: ReadonlyArray<LooseIssue>, under: readonly string[]) => {
    for (const issue of issues) {
      const at = [...under, ...issue.path.map((p) => (typeof p === 'number' ? '[]' : typeof p === 'string' && FIELD.test(p) ? p : '{}'))];
      const members = issue.code === 'invalid_union' && Array.isArray(issue.errors) ? (issue.errors as LooseIssue[][]).filter((m) => Array.isArray(m) && m.length > 0) : [];
      if (members.length > 0) {
        walk(members.reduce((least, m) => (m.length < least.length ? m : least)), at);
        continue;
      }
      const path = at.join('.') || '(root)';
      const message = `${issue.code ?? 'invalid'}${wanted(issue)}`;
      if (seen.has(`${path} ${message}`)) continue;
      seen.add(`${path} ${message}`);
      if (out.length < MAX_ISSUES) out.push({ path, message });
    }
  };
  walk(error.issues, []);
  return out;
}

/** Says a bad response once: to the host if it asked, or as one warning. A host that throws does not change what the caller gets. */
function report(opts: ClientOptions, r: BadResponseReport): void {
  try {
    if (opts.onBadResponse) opts.onBadResponse(r);
    else console.warn('BAD_RESPONSE', JSON.stringify(r));
  } catch {
    console.warn('BAD_RESPONSE', JSON.stringify(r));
  }
}

type Opt = z.ZodType | undefined;
type AnyRoute = Route<z.ZodType, Opt, Opt, Opt>;
type BodyOf<R> = R extends Route<z.ZodType, infer B, Opt, Opt> ? (B extends z.ZodType ? z.input<B> : undefined) : never;
type ParamsOf<R> = R extends Route<z.ZodType, Opt, infer P, Opt> ? (P extends z.ZodType ? z.input<P> : undefined) : never;
type QueryOf<R> = R extends Route<z.ZodType, Opt, Opt, infer Q> ? (Q extends z.ZodType ? z.input<Q> : undefined) : never;
type ResOf<R> = R extends Route<infer Res, Opt, Opt, Opt> ? z.infer<Res> : never;

/** Calls one declared route and validates the response against its contract. Nothing untyped crosses the seam. */
export async function call<R extends AnyRoute>(
  opts: ClientOptions,
  r: R,
  body?: BodyOf<R>,
  params?: ParamsOf<R>,
  query?: QueryOf<R>,
): Promise<ResOf<R>> {
  const f = opts.fetch ?? fetch;
  const token = (await opts.getToken?.()) ?? null;
  const url = opts.baseUrl.replace(/\/$/, '') + fillPath(r.path, params as Record<string, string | number> | undefined) + fillQuery(query as Record<string, string | number | undefined> | undefined);
  const init: RequestInit = {
    method: r.method,
    headers: {
      accept: 'application/json',
      ...opts.headers,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    ...(opts.credentials ? { credentials: opts.credentials } : {}),
  };
  const extra = r.method === 'GET' ? (opts.readRetries ?? 2) : 0;
  const delays = opts.retryDelaysMs ?? RETRY_DELAYS_MS;
  const timeoutMs = opts.timeoutMs ?? 15_000;
  const deadline = Date.now() + (opts.readDeadlineMs ?? READ_DEADLINE_MS);
  for (let tryNo = 0; ; tryNo++) {
    const got = await attempt(f, url, init, tryNo === 0 ? timeoutMs : Math.min(timeoutMs, deadline - Date.now()));
    // The last try's outcome (review LOW-1): an early try heard, then nothing, is a line that was lost.
    const heard = got.kind === 'answer' || got.heard;
    const cut = got.kind === 'answer' && got.res.ok && got.res.status !== 204 && !got.isJson;
    const wait = delays[Math.min(tryNo, delays.length - 1)] ?? 0;
    const room = deadline - Date.now() - wait >= MIN_TRY_MS;
    if (tryNo < extra && room && (got.kind === 'none' || cut)) {
      const reason = got.kind === 'none' ? (got.error.code as 'NETWORK' | 'TIMEOUT') : 'CUT_BODY';
      tell(() => opts.onRetry?.({ method: r.method, path: r.path, nextTry: tryNo + 2, reason }));
      await sleep(wait);
      continue;
    }
    tell(() => opts.onNetwork?.(heard));
    if (got.kind === 'none') throw got.error;
    return settle(opts, r, got.res, got.json, got.isJson);
  }
}

const RETRY_DELAYS_MS: readonly number[] = [500, 1500];
const READ_DEADLINE_MS = 30_000;
/** A try with less than this left is not started: it could only time out. */
const MIN_TRY_MS = 2_000;
/** A host's hook that throws changes nothing about the call. */
const tell = (fn: () => void) => {
  try {
    fn();
  } catch {
    // ignored
  }
};
const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** `heard`: no usable answer, but the server's headers did arrive (the body was lost on the way). */
type Attempt = { kind: 'none'; error: ApiCallError; heard: boolean } | { kind: 'answer'; res: Response; json: unknown; isJson: boolean };

/** One try: the request and its body under one timeout. A body cut off mid-read is an answer that is not JSON. */
async function attempt(f: typeof fetch, url: string, init: RequestInit, timeoutMs: number): Promise<Attempt> {
  let res: Response;
  try {
    res = await f(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    const timedOut = e instanceof Error && e.name === 'TimeoutError';
    return { kind: 'none', error: new ApiCallError(timedOut ? 'TIMEOUT' : 'NETWORK', e instanceof Error ? e.message : 'network error', 0, null), heard: false };
  }
  let isJson = true;
  let lost: unknown = null;
  const json: unknown = await res.json().catch((e: unknown) => {
    isJson = false;
    // Not JSON at all is a SyntaxError; anything else is the body itself lost on the way (the timeout, a dropped line).
    if (!(e instanceof SyntaxError)) lost = e;
    return null;
  });
  if (lost !== null) {
    const timedOut = lost instanceof Error && (lost.name === 'TimeoutError' || lost.name === 'AbortError');
    const why = lost instanceof Error ? lost.message : 'body lost';
    return { kind: 'none', error: new ApiCallError(timedOut ? 'TIMEOUT' : 'NETWORK', why, res.status, res.headers.get(TRACE_HEADER)), heard: true };
  }
  return { kind: 'answer', res, json, isJson };
}

/** Turns an answer into the route's typed result, or its typed error. */
function settle<R extends AnyRoute>(opts: ClientOptions, r: R, res: Response, json: unknown, isJson: boolean): ResOf<R> {
  const traceId = res.headers.get(TRACE_HEADER);
  if (!res.ok) {
    const err = ApiError.safeParse(json);
    if (err.success) {
      const e = err.data.error;
      throw new ApiCallError(e.code, e.message, res.status, e.traceId, e.issues ?? [], e.triesLeft ?? null, e.retryAfterSeconds ?? null, e.left ?? null, e.cap ?? null);
    }
    // Not an error of ours: a page from the host in front of the API, or an error code this build does not know.
    const issues = isJson ? badResponseIssues(err.error) : [];
    report(opts, { method: r.method, path: r.path, status: res.status, traceId, json: isJson, issues });
    throw new ApiCallError('BAD_RESPONSE', `HTTP ${res.status}`, res.status, traceId, issues);
  }
  const parsed = r.response.safeParse(json);
  if (!parsed.success) {
    const issues = isJson ? badResponseIssues(parsed.error) : [];
    report(opts, { method: r.method, path: r.path, status: res.status, traceId, json: isJson, issues });
    throw new ApiCallError('BAD_RESPONSE', 'response did not match its contract', res.status, traceId, issues);
  }
  return parsed.data as ResOf<R>;
}

type Routes = typeof routes;
/** A route without path parameters takes its body (if any); one with them takes the parameters first. A GET with a query takes it last. */
type Method<R> = QueryOf<R> extends undefined ? Plain<R> : ParamsOf<R> extends undefined ? (query?: QueryOf<R>) => Promise<ResOf<R>> : (params: ParamsOf<R>, query?: QueryOf<R>) => Promise<ResOf<R>>;
type Plain<R> = ParamsOf<R> extends undefined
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
      out[ctx][name] = r.query
        ? r.params
          ? (params?: unknown, query?: unknown) => call(opts, r, undefined, params as never, query as never)
          : (query?: unknown) => call(opts, r, undefined, undefined, query as never)
        : r.params
          ? (params?: unknown, body?: unknown) => call(opts, r, body as never, params as never)
          : (body?: unknown) => call(opts, r, body as never);
  }
  return out as unknown as SkillRxClient;
}
export { SessionManager, type SessionStore } from './session';
