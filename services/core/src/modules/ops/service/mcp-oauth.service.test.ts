import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { IssuedTokens, McpAuthorizationRow, McpClientRow, McpOAuthStore } from '../repository/mcp-store';
import type { McpConfig } from './mcp-config';
import { McpOAuthService } from './mcp-oauth.service';

/** An in-memory store with the same compare-and-set rules as the Drizzle one. */
class FakeStore implements McpOAuthStore {
  clients = new Map<string, McpClientRow>();
  auths = new Map<string, McpAuthorizationRow & { codeHash: string | null }>();
  grants: Array<{ id: string; doctorId: string; clientId: string; revoked: boolean } & IssuedTokens> = [];
  async registerClient(row: McpClientRow) {
    this.clients.set(row.id, row);
  }
  async findClient(id: string) {
    return this.clients.get(id) ?? null;
  }
  async createAuthorization(i: Parameters<McpOAuthStore['createAuthorization']>[0]) {
    const id = crypto.randomUUID();
    const c = this.clients.get(i.clientId)!;
    this.auths.set(id, { id, clientId: i.clientId, clientName: c.clientName, redirectUri: i.redirectUri, codeChallenge: i.codeChallenge, state: i.state, expiresAt: i.expiresAt, doctorId: null, decision: null, codeExpiresAt: null, codeUsedAt: null, codeHash: null });
    return id;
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
  async createGrant(i: { doctorId: string; clientId: string } & IssuedTokens) {
    const id = crypto.randomUUID();
    this.grants.push({ id, revoked: false, ...i });
    return id;
  }
  async rotateRefresh(old: string, next: IssuedTokens, now: Date, clientId: string | null) {
    const g = this.grants.find((x) => x.refreshHash === old && !x.revoked && x.refreshExpiresAt > now && (clientId === null || x.clientId === clientId));
    if (!g) return null;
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
}

const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const config: McpConfig = { enabled: true, writesEnabled: true, publicApiUrl: 'https://api.example.test', learnerWebUrl: 'https://app.example.test', allowLocalRedirects: false, appEnv: 'staging' };
const verifier = 'v'.repeat(50);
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
    const consent = new URL(await svc.startAuthorization({ response_type: 'code', client_id, redirect_uri: CLAUDE, code_challenge: challenge, code_challenge_method: 'S256', state: 's' }));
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
      svc.startAuthorization({ response_type: 'code', client_id, redirect_uri: 'https://claude.com/api/mcp/auth_callback', code_challenge: challenge, code_challenge_method: 'S256' }),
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

  it('a code expires after five minutes; a request after ten', async () => {
    const { svc, tick, allowed } = setup();
    const { client_id, back } = await allowed();
    tick(5 * 60_000 + 1);
    await expect(
      svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier }),
    ).rejects.toMatchObject({ error: 'invalid_grant' });
    const consent = new URL(await svc.startAuthorization({ response_type: 'code', client_id, redirect_uri: CLAUDE, code_challenge: challenge, code_challenge_method: 'S256' }));
    tick(10 * 60_000 + 1);
    await expect(svc.view(consent.searchParams.get('request')!)).rejects.toMatchObject({ status: 404 });
  });

  it('rotates the refresh token, bound to its client; the old one and the old access token stop working', async () => {
    const { svc, allowed } = setup();
    const { client_id, back } = await allowed();
    const first = await svc.token({ grant_type: 'authorization_code', code: back.searchParams.get('code')!, redirect_uri: CLAUDE, client_id, code_verifier: verifier });
    await expect(svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id: 'mcpc_other' })).rejects.toMatchObject({ error: 'invalid_grant' });
    const next = await svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id });
    await expect(svc.token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id })).rejects.toMatchObject({ error: 'invalid_grant' });
    expect(await svc.authenticate(first.access_token)).toBeNull();
    expect(await svc.authenticate(next.access_token)).not.toBeNull();
    await svc.revokeToken(next.refresh_token);
    expect(await svc.authenticate(next.access_token)).toBeNull();
  });

  it('a deny sends access_denied back and answers the request for good', async () => {
    const { svc } = setup();
    const { client_id } = await svc.register({ redirect_uris: [CLAUDE] });
    const id = new URL(await svc.startAuthorization({ response_type: 'code', client_id, redirect_uri: CLAUDE, code_challenge: challenge, code_challenge_method: 'S256' })).searchParams.get('request')!;
    const { redirectTo } = await svc.decide({ id, doctorId: DOCTOR, decision: 'deny' });
    expect(new URL(redirectTo).searchParams.get('error')).toBe('access_denied');
    await expect(svc.decide({ id, doctorId: DOCTOR, decision: 'allow' })).rejects.toMatchObject({ status: 404 });
  });
});
