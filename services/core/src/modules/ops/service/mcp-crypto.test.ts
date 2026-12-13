import { describe, expect, it } from 'vitest';
import { argsHash, argsKeyFrom, fourDigitCode, newSecret, pkceMatches, sha256 } from './mcp-crypto';

describe('connector secrets', () => {
  it('checks PKCE S256 against the RFC 7636 example, and refuses a malformed verifier', () => {
    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    expect(pkceMatches(verifier, 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')).toBe(true);
    expect(pkceMatches(verifier, 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cN')).toBe(false);
    expect(pkceMatches('short', 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')).toBe(false);
  });
  it('makes prefixed random secrets and stores only their 64-hex hash', () => {
    const a = newSecret('mcpat');
    expect(a).toMatch(/^mcpat_[A-Za-z0-9_-]{43}$/);
    expect(a).not.toBe(newSecret('mcpat'));
    expect(sha256(a)).toMatch(/^[0-9a-f]{64}$/);
  });
  it('hashes arguments the same whatever their key order', () => {
    const key = argsKeyFrom('k'.repeat(32));
    expect(argsHash({ a: 1, b: { c: 2, d: [1, 2] } }, key)).toBe(argsHash({ b: { d: [1, 2], c: 2 }, a: 1 }, key));
    expect(argsHash({ a: 1 }, key)).not.toBe(argsHash({ a: 2 }, key));
  });
  it('the hash of arguments is keyed: a guessed phone number cannot be tested without the server’s secret', () => {
    const args = { phone: '+919812345678' };
    expect(argsHash(args, argsKeyFrom('k'.repeat(32)))).toMatch(/^[0-9a-f]{64}$/);
    expect(argsHash(args, argsKeyFrom('k'.repeat(32)))).not.toBe(argsHash(args, argsKeyFrom('j'.repeat(32))));
    expect(argsHash(args, argsKeyFrom('k'.repeat(32)))).not.toBe(sha256(JSON.stringify(args)));
  });
  it('a typed code is four digits', () => {
    for (let i = 0; i < 50; i++) expect(fourDigitCode()).toMatch(/^[1-9]\d{3}$/);
  });
});
