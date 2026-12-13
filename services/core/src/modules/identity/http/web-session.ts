import { CLIENT_HEADER, SESSION_HINT_COOKIE, WEB_CLIENT, routes, type Session } from '@skillrx/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { allowedOrigins } from '../../../platform/http';
import { REFRESH_TTL_SECONDS } from '../domain/policy';

/** The web refresh cookie. Path-scoped to the auth routes, so no other request carries it. */
export const REFRESH_COOKIE = 'skillrx_refresh';
const PATH = '/v1/auth';

/**
 * The web session (R0-010). A browser asks for it with `x-skillrx-client: web`; the refresh token then travels in an
 * httpOnly, Secure cookie that page script cannot read. Native apps never send the header and keep the body flow.
 *
 * CSRF: a cookie is sent by the browser on its own, so a request that spends it must also carry the custom header (a
 * cross-site form cannot set one, and a cross-site fetch that does needs a CORS preflight we refuse) and an Origin in
 * CORS_ORIGINS. Both are checked on verify (login CSRF), refresh and sign-out.
 */
export class WebSession {
  private readonly origins: string[];
  private readonly sameSite: string;
  private readonly hintDomain: string | null;
  constructor(env: Pick<Env, 'CORS_ORIGINS' | 'AUTH_COOKIE_SAMESITE'> & Partial<Pick<Env, 'SESSION_HINT_DOMAIN'>>) {
    this.origins = allowedOrigins(env.CORS_ORIGINS);
    this.sameSite = { none: 'None', lax: 'Lax', strict: 'Strict' }[env.AUTH_COOKIE_SAMESITE];
    this.hintDomain = env.SESSION_HINT_DOMAIN ?? null;
  }

  /** True when the request asked for the cookie; throws FORBIDDEN when it asked from an origin we do not serve. */
  wants(req: FastifyRequest): boolean {
    if (req.headers[CLIENT_HEADER] !== WEB_CLIENT) return false;
    const origin = req.headers.origin;
    if (!origin || !this.origins.includes(origin)) throw new AppError('FORBIDDEN', 'This page may not use the sign-in cookie.');
    return true;
  }

  /**
   * The refresh token to spend: the body's (native, or a web tab whose browser refused the cookie), else the cookie's.
   * A cookie is only read for a request that passed `wants`.
   */
  tokenOf(req: FastifyRequest, body: { refreshToken?: string }, web: boolean): string | null {
    if (body.refreshToken) return body.refreshToken;
    if (!web) throw new AppError('FORBIDDEN', `Send the refresh token, or the ${CLIENT_HEADER} header from the web app.`);
    return readCookie(req.headers.cookie, REFRESH_COOKIE);
  }

  set(reply: FastifyReply, token: string): void {
    this.send(reply, this.cookie(token, REFRESH_TTL_SECONDS), this.hint('1', REFRESH_TTL_SECONDS));
  }

  clear(reply: FastifyReply): void {
    this.send(reply, this.cookie('', 0), this.hint('', 0));
  }

  private send(reply: FastifyReply, refresh: string, hint: string | null): void {
    void reply.header('set-cookie', hint ? [refresh, hint] : refresh);
  }

  /**
   * The website's hint (`SESSION_HINT_COOKIE`), for the whole site when SESSION_HINT_DOMAIN is set: no token, lives as
   * long as the refresh cookie, httpOnly (only the site's server reads it). Lax, since the site's pages read it on a
   * top-level visit.
   */
  private hint(value: string, maxAge: number): string | null {
    if (!this.hintDomain) return null;
    return `${SESSION_HINT_COOKIE}=${value}; Max-Age=${maxAge}; Domain=${this.hintDomain}; Path=/; HttpOnly; Secure; SameSite=Lax`;
  }

  private cookie(value: string, maxAge: number): string {
    // No Domain: the cookie belongs to the API's host alone. Secure is required by SameSite=None and right anyway.
    return `${REFRESH_COOKIE}=${value}; Max-Age=${maxAge}; Path=${PATH}; HttpOnly; Secure; SameSite=${this.sameSite}`;
  }
}

/**
 * What a web verify or refresh returns. Verify keeps the token in the body too, once: the app spends it at once with a
 * cookie refresh to learn whether the browser kept the cookie, and holds it in memory only if it did not. A refresh by
 * the cookie leaves the token out: it lives in the cookie alone.
 */
export function webBody(session: Session, byCookie: boolean): Session {
  if (!byCookie) return session;
  const rest: Session = { ...session };
  delete rest.refreshToken;
  return routes.identity.refresh.response.parse(rest);
}

export function readCookie(header: string | undefined, name: string): string | null {
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim() || null;
  }
  return null;
}
