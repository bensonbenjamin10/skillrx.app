import type { LogDetail } from '../reader/ink/log';

type Log = (code: string, detail?: LogDetail) => void;

/** A path segment that is a record's key (a uuid, a number, a long token with a digit), not a route's word. */
const KEY = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+|(?=.*\d)[A-Za-z0-9_-]{12,})$/i;

/**
 * The call's path without its host or query, keys masked as `:id`: what was asked for, never what was sent with it
 * or whose record it was. One regex, so it reads the same on Hermes (whose URL never throws) and on the web.
 */
export function pathOf(input: RequestInfo | URL): string {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const path = raw.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, '').split(/[?#]/)[0] || '/';
  return path
    .split('/')
    .map((s) => (KEY.test(s) ? ':id' : s))
    .join('/');
}

const methodOf = (input: RequestInfo | URL, init?: RequestInit): string =>
  init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET');

/** A logger that throws never changes what the call returns. */
function safe(log: Log, code: string, detail: LogDetail): void {
  try {
    log(code, detail);
  } catch {
    // The log line is lost; the call's answer is not.
  }
}

/**
 * Wraps fetch so a release build says why a call failed (RCA 16 Dec: a start that showed "Can't reach SkillRx" left
 * no trace on the device). A call that got no answer logs `NET_FAIL` with the error's name and how long it waited (a
 * timeout is `TimeoutError` on the web and may be `AbortError` on Android); an answer of 500 or more logs
 * `NET_STATUS`. Below 500 nothing is logged. Method, masked path, status and times only: never a body, header, query
 * or token. The result or error passes through unchanged.
 */
export function loggedFetch(f: typeof fetch, log: Log, now: () => number = Date.now): typeof fetch {
  return async (input, init) => {
    const started = now();
    const method = methodOf(input, init);
    const path = pathOf(input);
    try {
      const res = await f(input, init);
      if (res.status >= 500) safe(log, 'NET_STATUS', { method, path, status: res.status, ms: now() - started });
      return res;
    } catch (e) {
      // The name and a short, URL-free message: "Network request failed", "Aborted", a TLS or DNS reason.
      const error = e instanceof Error ? e.name : typeof e;
      const message = e instanceof Error ? e.message.replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, '<url>').slice(0, 120) : '';
      safe(log, 'NET_FAIL', { method, path, error, message, ms: now() - started });
      throw e;
    }
  };
}
