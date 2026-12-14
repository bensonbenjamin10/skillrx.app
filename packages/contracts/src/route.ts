import type { z } from 'zod';

/**
 * A route is the one seam between client and server: method, path and the zod schemas of what crosses the wire.
 * The API validates against it; the typed client is built from it. A route that is not declared here does not exist.
 */
export interface Route<
  Res extends z.ZodType = z.ZodType,
  Body extends z.ZodType | undefined = undefined,
  Params extends z.ZodType | undefined = undefined,
  Query extends z.ZodType | undefined = undefined,
> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Path parameters are written `:name` and declared in `params`. */
  path: `/v1/${string}`;
  response: Res;
  body?: Body;
  /** The path parameters, as strings in and their parsed form out (`:number` → a number). */
  params?: Params;
  /** A GET's query string, when the client sends one (values are strings on the wire; leave a key out to omit it). */
  query?: Query;
  /** True when the route needs a signed-in doctor (a bearer access token). */
  auth?: boolean;
  /** True when the route needs an admin (identity decides who is one). Implies `auth`. */
  admin?: boolean;
  /** The largest request body in bytes, when it is not the server's default (1 MiB). */
  bodyLimit?: number;
  /** True when the server must keep the exact request bytes (a webhook whose signature covers the raw body). */
  rawBody?: boolean;
}

export const route = <
  Res extends z.ZodType,
  Body extends z.ZodType | undefined = undefined,
  Params extends z.ZodType | undefined = undefined,
  Query extends z.ZodType | undefined = undefined,
>(
  r: Route<Res, Body, Params, Query>,
): Route<Res, Body, Params, Query> => r;

/** The path with its `:name` parameters filled in, URL-encoded. A missing parameter throws. */
export function fillPath(path: string, params: Record<string, string | number> | undefined): string {
  return path.replace(/:([A-Za-z]+)/g, (_m, name: string) => {
    const v = params?.[name];
    if (v === undefined || v === '') throw new Error(`missing path parameter "${name}"`);
    return encodeURIComponent(String(v));
  });
}

/** "?from=fever" for a route's query: keys left out (undefined) are not sent; nothing to send is "". */
export function fillQuery(query: Record<string, string | number | undefined> | undefined): string {
  const pairs = Object.entries(query ?? {}).filter((e): e is [string, string | number] => e[1] !== undefined);
  return pairs.length ? `?${pairs.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&')}` : '';
}
