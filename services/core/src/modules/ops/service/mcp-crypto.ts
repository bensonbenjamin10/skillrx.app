import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Opaque secrets for the connector (ADR-0004): 32 random bytes, base64url, with a short prefix so a leaked string can
 * be recognised in a log ("mcpat_" is an access token). Only the SHA-256 of a secret is ever stored.
 */
export type SecretKind = 'mcpcode' | 'mcpat' | 'mcprt' | 'mcpcf' | 'mcpck' | 'mcpc';

export const newSecret = (kind: SecretKind): string => `${kind}_${randomBytes(32).toString('base64url')}`;

export const sha256 = (value: string): string => createHash('sha256').update(value, 'utf8').digest('hex');

/** A 4-digit code the card shows for a live or irreversible change, 1000–9999. */
export const fourDigitCode = (): string => String(randomInt(1000, 10_000));

/** RFC 7636 S256: BASE64URL(SHA256(verifier)) equals the challenge, compared in constant time. */
export function pkceMatches(verifier: string, challenge: string): boolean {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)) return false;
  const computed = Buffer.from(createHash('sha256').update(verifier, 'ascii').digest('base64url'));
  const expected = Buffer.from(challenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}

/** The key the call log hashes arguments under, from the server's secret: nobody without it can test a guess. */
export const argsKeyFrom = (serverSecret: string): string => createHmac('sha256', serverSecret).update('mcp-args-hash').digest('hex');

/**
 * A stable hash of a tool's arguments for the call log: keys sorted, so the same call hashes the same. Keyed, because
 * arguments can be small enough to guess (a phone number, a doctor's id) and the log outlives the account they name.
 */
export function argsHash(args: unknown, key: string): string {
  const canon = (v: unknown): unknown =>
    Array.isArray(v)
      ? v.map(canon)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, canon((v as Record<string, unknown>)[k])]))
        : v;
  return createHmac('sha256', key).update(JSON.stringify(canon(args ?? {})) ?? '', 'utf8').digest('hex');
}
