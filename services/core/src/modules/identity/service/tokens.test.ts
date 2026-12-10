import { describe, expect, it } from 'vitest';
import { TokenService } from './tokens';

const secret = 'a'.repeat(40);
const t = new TokenService({ JWT_SECRET: secret });
const now = new Date('2026-12-10T10:00:00Z');
const id = '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11';

describe('TokenService', () => {
  it('signs an access token that verifies to the doctor id until it expires', () => {
    const { token, expiresAt } = t.signAccess(id, now);
    expect(t.verifyAccess(token, now)).toBe(id);
    expect(expiresAt.getTime() - now.getTime()).toBe(15 * 60_000);
    expect(t.verifyAccess(token, expiresAt)).toBeNull();
  });
  it('refuses a token signed with another secret, a tampered payload, and alg none', () => {
    const { token } = t.signAccess(id, now);
    expect(new TokenService({ JWT_SECRET: 'b'.repeat(40) }).verifyAccess(token, now)).toBeNull();
    const [h, , s] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ iss: 'skillrx', sub: 'someone-else', typ: 'access', exp: 9e9 })).toString('base64url');
    expect(t.verifyAccess(`${h}.${forged}.${s}`, now)).toBeNull();
    const none = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    expect(t.verifyAccess(`${none}.${token.split('.')[1]}.`, now)).toBeNull();
    expect(t.verifyAccess('garbage', now)).toBeNull();
  });
  it('makes unguessable refresh tokens and stores only their hash', () => {
    const a = t.newRefresh();
    const b = t.newRefresh();
    expect(a.token).not.toBe(b.token);
    expect(a.hash).toBe(t.hashRefresh(a.token));
    expect(a.hash).not.toContain(a.token);
  });
});
