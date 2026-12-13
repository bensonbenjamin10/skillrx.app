import { isIP } from 'node:net';
import { DEMO_COOKIE } from './data/demo-reply';

const VISITOR = /^[A-Za-z0-9_-]{16,64}$/;

/** The visitor's id from the demo cookie, if it is one the site made; null means make one. */
export const visitorFrom = (cookie: string | undefined): string | null => (cookie && VISITOR.test(cookie) ? cookie : null);

/** A new visitor id: 24 random bytes as base64url (32 characters), from the platform's secure random source. */
export const newVisitor = (): string => Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url');

/**
 * The visitor's address, from the one header the site's trusted proxy writes (config `clientIpHeader`), never one the
 * browser can set. Anything that is not a plain address is dropped: the API then answers nothing (shared cap).
 */
export function clientIp(headers: Headers, header: string | null): string | undefined {
  if (!header) return undefined;
  const v = headers.get(header)?.trim();
  return v && isIP(v) ? v : undefined;
}

export { DEMO_COOKIE };
