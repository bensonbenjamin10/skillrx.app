import type { z } from 'zod';

/**
 * A route is the one seam between client and server: method, path and the zod schemas of what crosses the wire.
 * The API validates against it; the typed client is built from it. A route that is not declared here does not exist.
 */
export interface Route<Res extends z.ZodType = z.ZodType, Body extends z.ZodType | undefined = undefined> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: `/v1/${string}`;
  response: Res;
  body?: Body;
  /** True when the route needs a signed-in doctor (a bearer access token). */
  auth?: boolean;
}

export const route = <Res extends z.ZodType, Body extends z.ZodType | undefined = undefined>(
  r: Route<Res, Body>,
): Route<Res, Body> => r;
