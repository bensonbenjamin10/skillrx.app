import type { z } from 'zod';

/**
 * A route is the one seam between client and server: method, path and the zod schemas of what crosses the wire.
 * The API validates against it; the typed client is built from it. A route that is not declared here does not exist.
 */
export interface Route<
  Res extends z.ZodType = z.ZodType,
  Body extends z.ZodType | undefined = undefined,
  Params extends z.ZodType | undefined = undefined,
> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Path parameters are written `:name` and declared in `params`. */
  path: `/v1/${string}`;
  response: Res;
  body?: Body;
  /** The path parameters, as strings in and their parsed form out (`:number` → a number). */
  params?: Params;
  /** True when the route needs a signed-in doctor (a bearer access token). */
  auth?: boolean;
  /** True when the route needs an admin (identity decides who is one). Implies `auth`. */
  admin?: boolean;
  /** The largest request body in bytes, when it is not the server's default (1 MiB). */
  bodyLimit?: number;
  /** True when the server must keep the exact request bytes (a webhook whose signature covers the raw body). */
  rawBody?: boolean;
}

export const route = <Res extends z.ZodType, Body extends z.ZodType | undefined = undefined, Params extends z.ZodType | undefined = undefined>(
  r: Route<Res, Body, Params>,
): Route<Res, Body, Params> => r;

/** The path with its `:name` parameters filled in, URL-encoded. A missing parameter throws. */
export function fillPath(path: string, params: Record<string, string | number> | undefined): string {
  return path.replace(/:([A-Za-z]+)/g, (_m, name: string) => {
    const v = params?.[name];
    if (v === undefined || v === '') throw new Error(`missing path parameter "${name}"`);
    return encodeURIComponent(String(v));
  });
}
