/**
 * How a connector tool does anything: it calls the same /v1 route a person's app would, in process, as the connected
 * admin (ADR-0004). The http layer implements this with `fastify.inject` and a short access token minted for that
 * admin, so every guard, validation and audit row of the route applies. Nothing here touches another context.
 */
export interface ApiRequest {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  /** Query values, sent apart from the path (which never carries a query string) and encoded by the caller. */
  query?: Record<string, string | number>;
  body?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export interface ApiCaller {
  call(req: ApiRequest): Promise<ApiResponse>;
}

/** Only plain /v1 paths: a filled-in slug can never smuggle `..`, a query string or another host. */
export const API_PATH = /^\/v1\/[A-Za-z0-9/_-]+$/;
export const pathAllowed = (path: string): boolean => API_PATH.test(path) && !path.includes('//');

/** A non-2xx answer, carrying the route's own typed code, message and issue list. */
export class ApiCallError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly issues: Array<{ path: string; message: string }>,
  ) {
    super(message);
  }
}

export function errorOf(res: ApiResponse): ApiCallError {
  const e = (res.body as { error?: { code?: unknown; message?: unknown; issues?: unknown } } | null)?.error;
  const code = typeof e?.code === 'string' ? e.code : `HTTP_${res.status}`;
  const message = typeof e?.message === 'string' ? e.message : `SkillRx answered ${res.status}.`;
  const issues = Array.isArray(e?.issues) ? (e.issues as Array<{ path: string; message: string }>) : [];
  return new ApiCallError(res.status, code, message, issues);
}

/** Calls a route and returns its JSON, or throws the route's own error. */
export async function callJson<T>(api: ApiCaller, req: ApiRequest): Promise<T> {
  const res = await api.call(req);
  if (res.status < 200 || res.status >= 300) throw errorOf(res);
  return res.body as T;
}

/** A slug as a path segment; anything else is refused before a call is made. */
export const seg = (s: string): string => {
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(s)) throw new ApiCallError(400, 'VALIDATION_FAILED', `"${s}" is not a valid id or slug.`, []);
  return s;
};
