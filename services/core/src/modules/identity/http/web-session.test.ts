import type { FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it } from 'vitest';
import { readCookie, WebSession, webBody } from './web-session';

const env = { CORS_ORIGINS: 'https://learner.example, http://localhost:8081', AUTH_COOKIE_SAMESITE: 'none' as const };
const req = (headers: Record<string, string>) => ({ headers }) as unknown as FastifyRequest;

describe('WebSession', () => {
  const web = new WebSession(env);
  it('is asked for by the header, and only from a listed origin', () => {
    expect(web.wants(req({}))).toBe(false);
    expect(web.wants(req({ 'x-skillrx-client': 'web', origin: 'https://learner.example' }))).toBe(true);
    expect(() => web.wants(req({ 'x-skillrx-client': 'web', origin: 'https://evil.example' }))).toThrow(/cookie/);
    expect(() => web.wants(req({ 'x-skillrx-client': 'web' }))).toThrow(/cookie/);
  });
  it('spends the body token first; the cookie only for a web request', () => {
    const r = req({ cookie: 'a=1; skillrx_refresh=tok123; b=2' });
    expect(web.tokenOf(r, { refreshToken: 'body' }, false)).toBe('body');
    expect(web.tokenOf(r, {}, true)).toBe('tok123');
    expect(() => web.tokenOf(r, {}, false)).toThrow(/x-skillrx-client/);
  });
  it('sets an httpOnly, Secure, path-scoped cookie with no Domain, and clears it', () => {
    const headers: string[] = [];
    const reply = { header: (_k: string, v: string) => headers.push(v) } as unknown as FastifyReply;
    web.set(reply, 'tok');
    web.clear(reply);
    expect(headers[0]).toBe('skillrx_refresh=tok; Max-Age=2592000; Path=/v1/auth; HttpOnly; Secure; SameSite=None');
    expect(headers[1]).toMatch(/^skillrx_refresh=; Max-Age=0;/);
    expect(headers.join()).not.toMatch(/Domain/i);
    const lax: string[] = [];
    new WebSession({ ...env, AUTH_COOKIE_SAMESITE: 'lax' }).set({ header: (_k: string, v: string) => lax.push(v) } as unknown as FastifyReply, 't');
    expect(lax[0]).toMatch(/SameSite=Lax$/);
  });
  it('with SESSION_HINT_DOMAIN, also sets and clears the website hint for the whole site, never with the token', () => {
    const sent: unknown[] = [];
    const reply = { header: (_k: string, v: unknown) => sent.push(v) } as unknown as FastifyReply;
    const hinted = new WebSession({ ...env, SESSION_HINT_DOMAIN: 'skillrx.app' });
    hinted.set(reply, 'tok');
    hinted.clear(reply);
    const [set, cleared] = sent as [string[], string[]];
    expect(set[0]).toBe('skillrx_refresh=tok; Max-Age=2592000; Path=/v1/auth; HttpOnly; Secure; SameSite=None');
    expect(set[1]).toBe('skillrx_session_hint=1; Max-Age=2592000; Domain=skillrx.app; Path=/; HttpOnly; Secure; SameSite=Lax');
    expect(cleared[1]).toBe('skillrx_session_hint=; Max-Age=0; Domain=skillrx.app; Path=/; HttpOnly; Secure; SameSite=Lax');
    expect(set[1]).not.toContain('tok');
  });
  it('leaves the token out of a cookie refresh', () => {
    const s = { accessToken: 'a', accessExpiresAt: '2026-12-11T10:15:00.000Z', refreshToken: 'r', refreshExpiresAt: '2027-01-10T10:00:00.000Z', doctor: { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', displayName: null, isNew: false } };
    expect(webBody(s, true)).not.toHaveProperty('refreshToken');
    expect(webBody(s, false).refreshToken).toBe('r');
  });
  it('reads one cookie from the header', () => {
    expect(readCookie(undefined, 'x')).toBeNull();
    expect(readCookie('x=', 'x')).toBeNull();
    expect(readCookie('xy=1; x=2', 'x')).toBe('2');
  });
});
