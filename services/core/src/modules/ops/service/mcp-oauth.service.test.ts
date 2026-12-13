import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { IssuedTokens, McpAuthorizationRow, McpClientRow, McpOAuthStore } from '../repository/mcp-store';
import type { Env } from '../../../config/env';
import { type McpConfig, mcpConfigFrom } from './mcp-config';
import { McpOAuthService } from './mcp-oauth.service';
import { AUTHORIZATION_TTL_MS } from '../domain/mcp-policy';

/** An in-memory store with the same compare-and-set rules as the Drizzle one. */
class FakeStore implements McpOAuthStore {
  clients = new Map<string, McpClientRow>();
  auths = new Map<string, McpAuthorizationRow & { codeHash: string | null }>();
  grants: Array<{ id: string; doctorId: string; clientId: string; authorizationId: string | null; revoked: boolean } & IssuedTokens> = [];
  retired = new Map<string, string>();
  sweeps = 0;
  async registerClient(row: McpClientRow) {
    this.clients.set(row.id, row);
  }
  async findClient(id: string) {
    return this.clients.get(id) ?? null;
  }
  async createAuthorization(i: Parameters<McpOAuthStore['createAuthorization']>[0]) {
    const id = crypto.randomUUID();
    const c = this.clients.get(i.clientId)!;
    this.auths.set(id, {
      id,
      clientId: i.clientId,
      clientName: c.clientName,
      redirectUri: i.redirectUri,
      codeChallenge: i.codeChallenge,
      state: i.state,
      expiresAt: i.expiresAt,
      doctorId: null,
      decision: null,
      codeExpiresAt: null,
      codeUsedAt: null,
      codeHash: null,
      userAgent: i.userAgent,
      ipHint: i.ipHint,
      createdAt: new Date(i.expiresAt.getTime() - AUTHORIZATION_TTL_MS),
    });
    return id;
  }
  async countPending(clientId: string, now: Date) {
    return [...this.auths.values()].filter((a) => a.clientId === clientId && !a.decision && a.expiresAt > now).length;
  }
  async revokeForReplayedCode(codeHash: string) {
    const a = [...this.auths.values()].find((x) => x.codeHash === codeHash && x.codeUsedAt);
    let n = 0;
    for (const g of this.grants)
      if (a && g.authorizationId === a.id && !g.revoked) {
        g.revoked = true;
        n++;
      }
    return n;
  }
  async findAuthorization(id: string) {
    return this.auths.get(id) ?? null;
  }
  async decide(i: Parameters<McpOAuthStore['decide']>[0]) {
    const a = this.auths.get(i.id);
    if (!a || a.decision || a.expiresAt <= i.now) return false;
    Object.assign(a, { doctorId: i.doctorId, decision: i.decision, codeHash: i.codeHash, codeExpiresAt: i.codeExpiresAt });
    return true;
  }
  async consumeCode(codeHash: string, now: Date) {
    const a = [...this.auths.values()].find((x) => x.codeHash === codeHash && x.decision === 'allowed' && !x.codeUsedAt && x.codeExpiresAt! > now);
    if (!a) return null;
    a.codeUsedAt = now;
    return a;
  }
  async createGrant(i: { doctorId: string; clientId: string; authorizationId: string | null } & IssuedTokens) {
    const id = crypto.randomUUID();
    this.grants.push({ id, revoked: false, ...i });
    return id;
  }
  async rotateRefresh(old: string, next: IssuedTokens, now: Date, clientId: string | null) {
    const g = this.grants.find((x) => x.refreshHash === old && !x.revoked && x.refreshExpiresAt > now && (clientId === null || x.clientId === clientId));
    if (!g) {
      const reused = this.grants.find((x) => x.id === this.retired.get(old));
      if (!reused) return null;
      reused.revoked = true;
      return 'reused' as const;
    }
    this.retired.set(old, g.id);
    Object.assign(g, next);
    return { grantId: g.id, doctorId: g.doctorId, clientName: 'Claude' };
  }
  async authenticate(hash: string, now: Date) {
    const g = this.grants.find((x) => x.accessHash === hash && !x.revoked && x.accessExpiresAt > now);
    return g ? { grantId: g.id, doctorId: g.doctorId, clientName: 'Claude' } : null;
  }
  async listConnections() {
    return [];
  }
  async revoke() {
    return false;
  }
  async revokeByTokenHash(hash: string) {
    for (const g of this.grants) if (g.accessHash === hash || g.refreshHash === hash) g.revoked = true;
  }
  async revokeDoctor(doctorId: string) {
    let n = 0;
    for (const g of this.grants)
      if (g.doctorId === doctorId && !g.revoked) {
        g.revoked = true;
        n++;
      }
    return n;
  }
  async sweep() {
    this.sweeps += 1;
  }
}

const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const config: McpConfig = { enabled: true, writesEnabled: true, publicApiUrl: 'https://api.example.test', learnerWebUrl: 'https://app.example.test', allowLocalRedirects: false, appEnv: 'staging', argsKey: 'k' };
const verifier = 'v'.repeat(50);
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const FROM = { userAgent: MAC, ip: '203.0.113.77' };
const authorize = (client_id: string, extra: Record<string, string> = {}) =>
  ({ response_type: 'code', client_id, redirect_uri: CLAUDE, code_challenge: challenge, code_challenge_method: 'S256', ...extra }) as const;
const challenge = createHash('sha256').update(verifier).digest('base64url');
const DOCTOR = '00000000-0000-4000-8000-000000000001';

function setup() {
  let now = new Date('2026-12-10T10:00:00Z');
  const store = new FakeStore();
  const svc = new McpOAuthService(store, config, () => now);
  const tick = (ms: number) => (now = new Date(now.getTime() + ms));
  /** Register, authorize, allow; returns the code and client. */
  const allowed = async () => {
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE], client_name: 'Claude' });
    const consent = new URL(await svc.startAuthorization(authorize(client_id, { state: 's' }), FROM));
    const { redirectTo } = await svc.decide({ id: consent.searchParams.get('request')!, doctorId: DOCTOR, decision: 'allow' });
    return { client_id, consent, back: new URL(redirectTo) };
  };
  return { svc, store, tick, allowed };
}

describe('McpOAuthService', () => {
  it('registers only Claude and ChatGPT callbacks and sends the browser to the learner web app’s consent page', async () => {
    const { svc, allowed } = setup();
    await expect(svc.register({ redirect_uris: ['https://evil.test/cb'] })).rejects.toMatchObject({ error: 'invalid_redirect_uri' });
    const { consent, back } = await allowed();
    expect(`${consent.origin}${consent.pathname}`).toBe('https://app.example.test/connect-ai');
    expect(back.searchParams.get('iss')).toBe('https://api.example.test');
    expect(back.searchParams.get('state')).toBe('s');
  });

  it('refuses an authorize whose callback the client did not register', async () => {
    const { svc } = setup();
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE] });
    await expect(
      svc.startAuthorization({ ...authorize(client_id), redirect_uri: 'https://claude.com/api/mcp/auth_callback' }, FROM),
    ).rejects.toMatchObject({ error: 'invalid_request' });
  });

  it('exchanges a code once, only with its verifier, client and callback, and stores only hashes', async () => {
    const { svc, store, allowed } = setup();
    const { client_id, back } = await allowed();
    const code = back.searchParams.get('code')!;
    const req = { grant_type: 'authorization_code' as const, code, redirect_uri: CLAUDE, client_id, code_verifier: verifier };
    await expect(svc.token({ ...req, code_verifier: 'w'.repeat(50) })).rejects.toMatchObject({ error: 'invalid_grant' });
    // That failed try spent the code: codes are single use whatever happens.
    await expect(svc.token(req)).rejects.toMatchObject({ error: 'invalid_grant' });
    const second = await allowed();
    const t = await svc.token({ ...req, client_id: second.client_id, code: second.back.searchParams.get('code')! });
    expect(t.access_token).toMatch(/^mcpat_/);
    const g = store.grants[0]!;
    expect(JSON.stringify(g)).not.toContain(t.access_token);
    expect(await svc.authenticate(t.access_token)).toMatchObject({ doctorId: DOCTOR });
  });

  it('a code expires after five minutes; a request after two, refused in words', async () => {
    const { svc, tick, allowed } = setup();
    const { client_id, back } = await allowed();
    tick(5 * 60_000 + 1);
    await expect(
      svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier }),
    ).rejects.toMatchObject({ error: 'invalid_grant' });
    const consent = new URL(await svc.startAuthorization(authorize(client_id), FROM));
    tick(AUTHORIZATION_TTL_MS + 1);
    await expect(svc.view(consent.searchParams.get('request')!, FROM)).rejects.toMatchObject({ status: 404, description: expect.stringMatching(/expired: requests last 2 minutes/) });
    await expect(svc.decide({ id: consent.searchParams.get('request')!, doctorId: DOCTOR, decision: 'allow' })).rejects.toMatchObject({ status: 404 });
  });

  it('rotates the refresh token, bound to its client; the old one and the old access token stop working', async () => {
    const { svc, allowed } = setup();
    const { client_id, back } = await allowed();
    const first = await svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier });
    await expect(svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id: 'mcpc_other' })).rejects.toMatchObject({ error: 'invalid_grant' });
    const next = await svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id });
    expect(await svc.authenticate(first.access_token)).toBeNull();
    expect(await svc.authenticate(next.access_token)).not.toBeNull();
    await svc.revokeToken(next.refresh_token);
    expect(await svc.authenticate(next.access_token)).toBeNull();
  });

  it('a deny sends access_denied back and answers the request for good', async () => {
    const { svc } = setup();
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE] });
    const id = new URL(await svc.startAuthorization(authorize(client_id), FROM)).searchParams.get('request')!;
    const { redirectTo } = await svc.decide({ id, doctorId: DOCTOR, decision: 'deny' });
    expect(new URL(redirectTo).searchParams.get('error')).toBe('access_denied');
    await expect(svc.decide({ id, doctorId: DOCTOR, decision: 'allow' })).rejects.toMatchObject({ status: 404 });
  });

  it('the consent card says when and from which browser the request started, and whether that is this browser', async () => {
    const { svc, tick } = setup();
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE], client_name: 'Claude' });
    const id = new URL(await svc.startAuthorization(authorize(client_id), FROM)).searchParams.get('request')!;
    tick(30_000);
    const v = await svc.view(id, FROM);
    expect(v.startedSecondsAgo).toBe(30);
    expect(v.startedFrom).toEqual({ browser: 'Chrome on macOS', ip: '203.0.113.x', sameAsThisBrowser: true });
    expect((await svc.view(id, { userAgent: 'curl/8', ip: '198.51.100.1' })).startedFrom.sameAsThisBrowser).toBe(false);
  });

  it('caps unanswered requests per client, checks the resource, and sweeps opportunistically', async () => {
    const { svc, store, tick } = setup();
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE] });
    expect(store.sweeps).toBe(1);
    await expect(svc.startAuthorization(authorize(client_id, { resource: 'https://evil.test/mcp' }), FROM)).rejects.toMatchObject({ error: 'invalid_target' });
    await svc.startAuthorization(authorize(client_id, { resource: 'https://api.example.test/mcp' }), FROM);
    for (let i = 0; i < 4; i++) await svc.startAuthorization(authorize(client_id), FROM);
    await expect(svc.startAuthorization(authorize(client_id), FROM)).rejects.toMatchObject({ error: 'temporarily_unavailable', status: 429 });
    tick(AUTHORIZATION_TTL_MS + 1);
    await svc.startAuthorization(authorize(client_id), FROM);
    expect(store.sweeps).toBe(1); // at most every 10 minutes
    tick(10 * 60_000);
    await svc.startAuthorization(authorize(client_id), FROM);
    expect(store.sweeps).toBe(2);
  });

  it('a rotated-out refresh token presented again revokes the whole connection', async () => {
    const { svc, allowed } = setup();
    const { client_id, back } = await allowed();
    const first = await svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier });
    const next = await svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id });
    await expect(svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id })).rejects.toMatchObject({ error: 'invalid_grant' });
    expect(await svc.authenticate(next.access_token)).toBeNull();
    await expect(svc.token({ grant_type: 'refresh_token', refresh_token: next.refresh_token, client_id })).rejects.toMatchObject({ error: 'invalid_grant' });
  });

  it('replaying a used authorization code revokes the connection it minted', async () => {
    const { svc, allowed } = setup();
    const { client_id, back } = await allowed();
    const req = { grant_type: 'authorization_code' as const, code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier };
    const t = await svc.token(req);
    expect(await svc.authenticate(t.access_token)).not.toBeNull();
    await expect(svc.token(req)).rejects.toMatchObject({ error: 'invalid_grant' });
    expect(await svc.authenticate(t.access_token)).toBeNull();
  });

  it('a doctor who lost the admin role loses every connection', async () => {
    const { svc, allowed } = setup();
    const { client_id, back } = await allowed();
    const t = await svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier });
    await svc.revokeDoctor(DOCTOR);
    expect(await svc.authenticate(t.access_token)).toBeNull();
  });
});

describe('mcpConfigFrom', () => {
  it('allows localhost callbacks only on a local API', () => {
    const env = { ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: false, JWT_SECRET: 'k'.repeat(32) } as const;
    expect(mcpConfigFrom({ ...env, APP_ENV: 'local' } as Env).allowLocalRedirects).toBe(true);
    expect(mcpConfigFrom({ ...env, APP_ENV: 'staging' } as Env).allowLocalRedirects).toBe(false);
    expect(mcpConfigFrom({ ...env, APP_ENV: 'production' } as Env).allowLocalRedirects).toBe(false);
  });

  it('keys the call log’s hashes from the server’s secret: another secret, another key (PR 74 review, L5)', () => {
    const env = { ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: false, APP_ENV: 'staging' } as const;
    const a = mcpConfigFrom({ ...env, JWT_SECRET: 'a'.repeat(32) } as Env).argsKey;
    const b = mcpConfigFrom({ ...env, JWT_SECRET: 'b'.repeat(32) } as Env).argsKey;
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain('a'.repeat(32));
    expect(mcpConfigFrom({ ...env, JWT_SECRET: 'a'.repeat(32) } as Env).argsKey).toBe(a);
  });
});
