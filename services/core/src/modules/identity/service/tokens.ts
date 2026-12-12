import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { ACCESS_TTL_SECONDS } from '../domain/policy';

const b64url = (b: Buffer | string): string => Buffer.from(b).toString('base64url');
const HEADER = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
const ISSUER = 'skillrx';
/** Picture passes are issued per window and stay good for a while past it (MediaPass in @skillrx/contracts). */
export const MEDIA_PASS_WINDOW_SECONDS = 12 * 3600;
export const MEDIA_PASS_GRACE_SECONDS = 24 * 3600;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Access tokens are HS256 JWTs signed with JWT_SECRET; refresh tokens are 256 random bits, stored only as a hash.
 * Hand-rolled on node:crypto because HS256 is a few lines and a library would be one more thing to trust.
 */
@Injectable()
export class TokenService {
  private readonly key: Buffer;
  constructor(@Inject(ENV) env: Pick<Env, 'JWT_SECRET'>) {
    this.key = Buffer.from(env.JWT_SECRET, 'utf8');
  }

  signAccess(doctorId: string, now: Date): { token: string; expiresAt: Date } {
    const iat = Math.floor(now.getTime() / 1000);
    const exp = iat + ACCESS_TTL_SECONDS;
    const payload = b64url(JSON.stringify({ iss: ISSUER, sub: doctorId, typ: 'access', iat, exp }));
    const sig = createHmac('sha256', this.key).update(`${HEADER}.${payload}`).digest('base64url');
    return { token: `${HEADER}.${payload}.${sig}`, expiresAt: new Date(exp * 1000) };
  }

  /** The doctor id in a valid, unexpired access token, or null. Checks the header too, so `alg: none` is refused. */
  verifyAccess(token: string, now: Date): string | null {
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== HEADER) return null;
    const expected = createHmac('sha256', this.key).update(`${parts[0]}.${parts[1]}`).digest();
    const given = Buffer.from(parts[2]!, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    let claims: { iss?: unknown; sub?: unknown; typ?: unknown; exp?: unknown };
    try {
      claims = JSON.parse(Buffer.from(parts[1]!, 'base64url').toString('utf8')) as typeof claims;
    } catch {
      return null;
    }
    if (claims.iss !== ISSUER || claims.typ !== 'access' || typeof claims.sub !== 'string' || typeof claims.exp !== 'number') return null;
    if (claims.exp * 1000 <= now.getTime()) return null;
    return claims.sub;
  }

  /**
   * A pass for loading pictures (`/media/...?p=`), which a picture tag cannot do with a bearer token: `<doctor>.<exp>.<sig>`.
   * The same pass for a whole 12-hour window, so picture urls stay stable and cached; good for 24 hours past the window.
   * Its HMAC is domain-separated from access tokens, so neither can stand in for the other.
   */
  signMediaPass(doctorId: string, now: Date): { pass: string; expiresAt: Date } {
    const t = Math.floor(now.getTime() / 1000);
    const exp = t - (t % MEDIA_PASS_WINDOW_SECONDS) + MEDIA_PASS_WINDOW_SECONDS + MEDIA_PASS_GRACE_SECONDS;
    return { pass: `${doctorId}.${exp}.${this.mediaSig(doctorId, exp)}`, expiresAt: new Date(exp * 1000) };
  }

  /** The doctor id in a valid, unexpired picture pass, or null. */
  verifyMediaPass(pass: string, now: Date): string | null {
    const parts = pass.split('.');
    if (parts.length !== 3) return null;
    const [doctorId, expText, sig] = parts as [string, string, string];
    if (!UUID.test(doctorId) || !/^[0-9]{1,12}$/.test(expText)) return null;
    const exp = Number(expText);
    // Compared as text, so only the one spelling of a signature is accepted (one pass, one url, one cache entry).
    const expected = Buffer.from(this.mediaSig(doctorId, exp), 'utf8');
    const given = Buffer.from(sig, 'utf8');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    return exp * 1000 > now.getTime() ? doctorId : null;
  }

  private mediaSig(doctorId: string, exp: number): string {
    return createHmac('sha256', this.key).update(`media-pass:${doctorId}:${exp}`).digest('base64url');
  }

  /** The first refresh token of a sign-in: random. */
  newRefresh(): { token: string; hash: string } {
    const token = randomBytes(32).toString('base64url');
    return { token, hash: this.hashRefresh(token) };
  }

  /**
   * The token that replaces `previous`: derived, not random, so a retry after a lost response can be answered with
   * the same successor. Only the holder of `previous` can derive it, and it needs the server's key.
   */
  successorOf(previous: string): { token: string; hash: string } {
    const token = createHmac('sha256', this.key).update(`refresh:${previous}`).digest('base64url');
    return { token, hash: this.hashRefresh(token) };
  }

  hashRefresh(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
