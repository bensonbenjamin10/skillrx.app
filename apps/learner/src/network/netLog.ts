import type { LogDetail } from '../reader/ink/log';

type Log = (code: string, detail?: LogDetail) => void;

/** The call's path without its host or query: what was asked for, never what was sent with it. */
export function pathOf(input: RequestInfo | URL): string {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  try {
    return new URL(raw).pathname;
  } catch {
    return raw.split('?')[0] ?? raw;
  }
}

/**
 * Wraps fetch so a release build says why a call failed (RCA 16 Dec: a start that showed "Can't reach SkillRx" left
 * no trace on the device). A call that got no answer logs `NET_FAIL` with the error's name (TimeoutError, TypeError…),
 * its message and how long it waited; an answer of 500 or more logs `NET_STATUS`. Answers below 500 log nothing.
 * Method, path, status and times only: never a body, header or token. The result or error passes through unchanged.
 */
export function loggedFetch(f: typeof fetch, log: Log, now: () => number = Date.now): typeof fetch {
  return async (input, init) => {
    const started = now();
    const method = init?.method ?? 'GET';
    const path = pathOf(input);
    try {
      const res = await f(input, init);
      if (res.status >= 500) log('NET_STATUS', { method, path, status: res.status, ms: now() - started });
      return res;
    } catch (e) {
      const error = e instanceof Error ? e.name : typeof e;
      const message = e instanceof Error ? e.message.slice(0, 120) : '';
      log('NET_FAIL', { method, path, error, message, ms: now() - started });
      throw e;
    }
  };
}
