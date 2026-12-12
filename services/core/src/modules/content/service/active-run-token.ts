import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

/**
 * The run token in `/v1/active/r/<token>/…` (ADR-0008 §6; Alpha ADR-0050 §2). A capability, not a session: whoever holds
 * it may read ONE lesson's files for at most two hours, and nothing else. `<payload>.<mac>`: the payload is base64url
 * JSON `[1, "skillrx", mediaId, pin, contentHash, runId, exp]` in Alpha's layout (its player v3 reads the content hash
 * from element 4 of its own url), and the mac is HMAC-SHA256 under ACTIVE_LESSON_RUN_SECRET. The lesson page can read its
 * own url, so the payload carries no doctor: a run is a random id.
 */
export const RUN_TOKEN_MAX_SEC = 2 * 60 * 60;
const VERSION = 1;
const ISSUER = 'skillrx';
const DOMAIN = 'skillrx-active-run.v1.';
const SKEW_SEC = 60;
/** A media id (ContentId's shape: 1–64 characters). */
const MEDIA_ID = /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/;
const HEX64 = /^[0-9a-f]{64}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** The whole token's grammar, matched before anything is decoded (and the run path's token part). */
export const RUN_TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,600}\.[A-Za-z0-9_-]{43}$/;

export interface RunClaims {
  mediaId: string;
  /** The library pin (sha256 of the signed manifest) the run was granted for. */
  pin: string;
  contentHash: string;
  runId: string;
  /** Expiry, unix seconds. */
  exp: number;
}

export type TokenCheck = { ok: true; claims: RunClaims } | { ok: false; reason: 'malformed' | 'signature' | 'expired' };

const mac = (payload: string, secret: string): string => createHmac('sha256', secret).update(DOMAIN + payload).digest('base64url');

export function mintRunToken(c: Omit<RunClaims, 'runId'> & { runId?: string }, secret: string, nowSec: number): string {
  if (!Number.isSafeInteger(c.exp) || c.exp <= nowSec || c.exp > nowSec + RUN_TOKEN_MAX_SEC) throw new RangeError('run token lifetime out of range');
  if (!MEDIA_ID.test(c.mediaId) || !HEX64.test(c.pin) || !HEX64.test(c.contentHash)) throw new RangeError('run token claim out of shape');
  const payload = Buffer.from(JSON.stringify([VERSION, ISSUER, c.mediaId, c.pin, c.contentHash, c.runId ?? randomUUID(), c.exp])).toString('base64url');
  return `${payload}.${mac(payload, secret)}`;
}

/** Reads a token: the mac first (nothing in an unauthenticated payload is believed), then its shape, then its life. */
export function readRunToken(token: string, secret: string, nowSec: number): TokenCheck {
  if (!RUN_TOKEN_PATTERN.test(token)) return { ok: false, reason: 'malformed' };
  const [payload, given] = token.split('.') as [string, string];
  const want = Buffer.from(mac(payload, secret));
  const got = Buffer.from(given);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return { ok: false, reason: 'signature' };
  let parts: unknown;
  try {
    parts = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, reason: 'malformed' };
  }
  if (!Array.isArray(parts) || parts.length !== 7 || parts[0] !== VERSION || parts[1] !== ISSUER) return { ok: false, reason: 'malformed' };
  const [, , mediaId, pin, contentHash, runId, exp] = parts as unknown[];
  if (typeof mediaId !== 'string' || !MEDIA_ID.test(mediaId) || typeof pin !== 'string' || !HEX64.test(pin) || typeof contentHash !== 'string' || !HEX64.test(contentHash))
    return { ok: false, reason: 'malformed' };
  if (typeof runId !== 'string' || !UUID.test(runId) || typeof exp !== 'number' || !Number.isSafeInteger(exp)) return { ok: false, reason: 'malformed' };
  if (exp > nowSec + RUN_TOKEN_MAX_SEC + SKEW_SEC) return { ok: false, reason: 'malformed' };
  if (exp <= nowSec) return { ok: false, reason: 'expired' };
  return { ok: true, claims: { mediaId, pin, contentHash, runId, exp } };
}
