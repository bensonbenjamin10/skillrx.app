import { Inject, Injectable } from '@nestjs/common';
import type { McpAuthorizationView, McpConnectionList } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import {
  abilitiesFor,
  appOf,
  AUTHORIZATION_TTL_MS,
  CODE_TTL_MS,
  MAX_PENDING_PER_CLIENT,
  maskIp,
  MCP_ACCESS_TTL_SECONDS,
  redirectAllowed,
  REFRESH_TTL_MS,
  SWEEP_EVERY_MS,
  userAgentSummary,
} from '../domain/mcp-policy';
import { type IssuedTokens, type McpGrantAuth, MCP_OAUTH_STORE, type McpOAuthStore } from '../repository/mcp-store';
import { MCP_CONFIG, type McpConfig } from './mcp-config';
import { newSecret, pkceMatches, sha256 } from './mcp-crypto';
import type { AuthorizeQuery, RegisterRequest, TokenRequest } from './mcp-oauth.schemas';

/** An RFC 6749 §5.2 error; `status` is what the endpoint answers with. */
export class OAuthError extends Error {
  constructor(
    readonly error: string,
    readonly description: string,
    readonly status = 400,
  ) {
    super(`${error}: ${description}`);
  }
}

/** The browser behind a request, as the HTTP layer saw it: the raw User-Agent and the client IP (never stored raw). */
export interface Requester {
  userAgent: string | undefined;
  ip: string | undefined;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  scope: string;
}

/** An `Clock` lets the unit tests move time. */
export const MCP_CLOCK = Symbol('MCP_CLOCK');
export type Clock = () => Date;

/**
 * The connector's OAuth 2.1 authorization server (ADR-0004): dynamic registration for Claude and ChatGPT, a request
 * the admin answers on the learner web app's /connect-ai page, PKCE-bound one-time codes, and rotating refresh tokens
 * bound to their client. It decides nothing about what a connection may do: that is the admin's role, re-read on
 * every MCP call.
 */
@Injectable()
export class McpOAuthService {
  private lastSweep = 0;

  constructor(
    @Inject(MCP_OAUTH_STORE) private readonly store: McpOAuthStore,
    @Inject(MCP_CONFIG) private readonly config: McpConfig,
    @Inject(MCP_CLOCK) private readonly now: Clock,
  ) {}

  redirectAllowed(uri: string): boolean {
    return redirectAllowed(uri, this.config.allowLocalRedirects);
  }

  /**
   * Housekeeping on the open write paths (register, authorize), at most every 10 minutes per process and never in the
   * caller's way: a failed sweep is logged and tried again later.
   */
  private sweepSoon(): void {
    const now = this.now();
    if (now.getTime() - this.lastSweep < SWEEP_EVERY_MS) return;
    this.lastSweep = now.getTime();
    this.store.sweep(now).catch((e: unknown) => log.warn('MCP_SWEEP_FAILED', 'could not sweep old connector state', { error: e instanceof Error ? e.message : String(e) }));
  }

  /** RFC 8707: a `resource`, when sent, must name this MCP server. Locally (no PUBLIC_API_URL) it is not checked. */
  private checkResource(resource: string | undefined): void {
    if (resource === undefined || !this.config.publicApiUrl) return;
    if (resource.replace(/\/$/, '') !== `${this.config.publicApiUrl}/mcp`)
      throw new OAuthError('invalid_target', `This server only grants access to ${this.config.publicApiUrl}/mcp.`);
  }

  async register(input: RegisterRequest) {
    this.sweepSoon();
    const refused = input.redirect_uris.find((u) => !this.redirectAllowed(u));
    if (refused)
      throw new OAuthError('invalid_redirect_uri', `Only Claude and ChatGPT may connect to SkillRx admin; ${refused} is not one of their addresses.`);
    const id = newSecret('mcpc').slice(0, 40);
    const clientName = input.client_name?.trim() || 'AI app';
    await this.store.registerClient({ id, clientName, redirectUris: input.redirect_uris });
    return {
      client_id: id,
      client_name: clientName,
      redirect_uris: input.redirect_uris,
      token_endpoint_auth_method: 'none' as const,
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      client_id_issued_at: Math.floor(this.now().getTime() / 1000),
    };
  }

  /** Checks the request against the client's registration and returns the consent page's address. Never redirects to an unmatched callback. */
  async startAuthorization(q: AuthorizeQuery, from: Requester): Promise<string> {
    this.sweepSoon();
    const client = await this.store.findClient(q.client_id);
    if (!client) throw new OAuthError('invalid_client', 'This AI app is not registered. Reconnect it.');
    if (!client.redirectUris.includes(q.redirect_uri) || !this.redirectAllowed(q.redirect_uri))
      throw new OAuthError('invalid_request', 'The redirect address does not match this AI app.');
    this.checkResource(q.resource);
    if ((await this.store.countPending(client.id, this.now())) >= MAX_PENDING_PER_CLIENT)
      throw new OAuthError('temporarily_unavailable', 'Too many connection requests are waiting for this AI app. Wait two minutes and try again.', 429);
    const id = await this.store.createAuthorization({
      clientId: client.id,
      redirectUri: q.redirect_uri,
      codeChallenge: q.code_challenge,
      state: q.state ?? null,
      resource: q.resource ?? null,
      userAgent: userAgentSummary(from.userAgent),
      ipHint: maskIp(from.ip),
      expiresAt: new Date(this.now().getTime() + AUTHORIZATION_TTL_MS),
    });
    const url = new URL('/connect-ai', this.config.learnerWebUrl);
    url.searchParams.set('request', id);
    return url.toString();
  }

  private async pending(id: string) {
    const row = await this.store.findAuthorization(id);
    if (!row) throw new OAuthError('invalid_request', 'This connection request was not found. Start again from Claude or ChatGPT.', 404);
    if (row.decision !== null) throw new OAuthError('invalid_request', 'This connection request was already answered. Start again from Claude or ChatGPT.', 404);
    if (row.expiresAt <= this.now())
      throw new OAuthError('invalid_request', 'This connection request has expired: requests last 2 minutes. Start again from Claude or ChatGPT.', 404);
    return row;
  }

  /** The consent card. `viewer` is the browser reading it, so the card can say whether it is the one that started it. */
  async view(id: string, viewer: Requester): Promise<McpAuthorizationView> {
    const row = await this.pending(id);
    const browser = row.userAgent ?? 'an unknown browser';
    const ip = row.ipHint ?? 'unknown';
    return {
      requestId: row.id,
      app: appOf(row.redirectUri),
      clientName: row.clientName,
      redirectUri: row.redirectUri,
      abilities: abilitiesFor(this.config.writesEnabled),
      writesEnabled: this.config.writesEnabled,
      expiresAt: row.expiresAt.toISOString(),
      startedAt: row.createdAt.toISOString(),
      startedSecondsAgo: Math.max(0, Math.round((this.now().getTime() - row.createdAt.getTime()) / 1000)),
      startedFrom: { browser, ip, sameAsThisBrowser: browser === userAgentSummary(viewer.userAgent) && ip === maskIp(viewer.ip) },
    };
  }

  /** Records the admin's answer and returns where the browser goes next (the app's callback, with `iss`). */
  async decide(input: { id: string; doctorId: string; decision: 'allow' | 'deny' }): Promise<{ redirectTo: string }> {
    const row = await this.pending(input.id);
    const now = this.now();
    const code = input.decision === 'allow' ? newSecret('mcpcode') : null;
    const recorded = await this.store.decide({
      id: row.id,
      doctorId: input.doctorId,
      decision: code ? 'allowed' : 'denied',
      codeHash: code ? sha256(code) : null,
      codeExpiresAt: code ? new Date(now.getTime() + CODE_TTL_MS) : null,
      now,
    });
    if (!recorded) throw new OAuthError('invalid_request', 'This request was already answered.', 409);
    const target = new URL(row.redirectUri);
    if (code) target.searchParams.set('code', code);
    else target.searchParams.set('error', 'access_denied');
    if (row.state !== null) target.searchParams.set('state', row.state);
    // RFC 9207: name the issuer, so the app can tell which server answered.
    if (this.config.publicApiUrl) target.searchParams.set('iss', this.config.publicApiUrl);
    return { redirectTo: target.toString() };
  }

  private issue(): { secrets: { access: string; refresh: string }; hashes: IssuedTokens } {
    const now = this.now().getTime();
    const access = newSecret('mcpat');
    const refresh = newSecret('mcprt');
    return {
      secrets: { access, refresh },
      hashes: {
        accessHash: sha256(access),
        accessExpiresAt: new Date(now + MCP_ACCESS_TTL_SECONDS * 1000),
        refreshHash: sha256(refresh),
        refreshExpiresAt: new Date(now + REFRESH_TTL_MS),
      },
    };
  }

  private response(s: { access: string; refresh: string }): TokenResponse {
    return { access_token: s.access, token_type: 'Bearer', expires_in: MCP_ACCESS_TTL_SECONDS, refresh_token: s.refresh, scope: 'admin' };
  }

  async token(input: TokenRequest): Promise<TokenResponse> {
    this.checkResource(input.resource);
    if (input.grant_type === 'refresh_token') {
      const { secrets, hashes } = this.issue();
      const rotated = await this.store.rotateRefresh(sha256(input.refresh_token), hashes, this.now(), input.client_id ?? null);
      if (rotated === 'reused') log.warn('MCP_REFRESH_REUSED', 'a rotated-out refresh token was presented; its connection is revoked');
      if (!rotated || rotated === 'reused') throw new OAuthError('invalid_grant', 'This connection has ended. Reconnect the AI app.');
      return this.response(secrets);
    }
    const codeHash = sha256(input.code);
    const row = await this.store.consumeCode(codeHash, this.now());
    if (!row) {
      // RFC 6749 §4.1.2: a code used twice revokes what it issued; the first exchange may have been an attacker's.
      const revoked = await this.store.revokeForReplayedCode(codeHash, this.now());
      if (revoked > 0) log.warn('MCP_CODE_REPLAYED', 'an authorization code was used twice; its connection is revoked', { revoked });
    }
    if (
      !row ||
      row.doctorId === null ||
      row.clientId !== input.client_id ||
      row.redirectUri !== input.redirect_uri ||
      !pkceMatches(input.code_verifier, row.codeChallenge)
    )
      throw new OAuthError('invalid_grant', 'The sign-in code is invalid, expired or already used.');
    const { secrets, hashes } = this.issue();
    await this.store.createGrant({ doctorId: row.doctorId, clientId: row.clientId, authorizationId: row.id, ...hashes });
    return this.response(secrets);
  }

  authenticate(accessToken: string): Promise<McpGrantAuth | null> {
    if (!accessToken.startsWith('mcpat_')) return Promise.resolve(null);
    return this.store.authenticate(sha256(accessToken), this.now());
  }

  async connections(doctorId: string): Promise<McpConnectionList> {
    const rows = await this.store.listConnections(doctorId, this.now());
    return {
      connections: rows.map((r) => ({
        id: r.id,
        app: appOf(r.redirectUri),
        clientName: r.clientName,
        createdAt: r.createdAt.toISOString(),
        lastUsedAt: r.lastUsedAt?.toISOString() ?? null,
      })),
    };
  }

  async disconnect(grantId: string, doctorId: string): Promise<void> {
    if (!(await this.store.revoke({ grantId, doctorId, now: this.now() })))
      throw new OAuthError('invalid_request', 'That connection was not found.', 404);
  }

  /** The doctor is no longer an admin: every connection they hold ends now, not when its tokens expire. */
  async revokeDoctor(doctorId: string): Promise<void> {
    const n = await this.store.revokeDoctor(doctorId, this.now());
    if (n > 0) log.info('MCP_GRANTS_REVOKED_NOT_ADMIN', 'a doctor who is no longer an admin had connections; revoked', { doctorId, revoked: n });
  }

  /** RFC 7009 revocation by the token itself; silent whether or not it matched. */
  async revokeToken(token: string): Promise<void> {
    if (!token.startsWith('mcpat_') && !token.startsWith('mcprt_')) return;
    await this.store.revokeByTokenHash(sha256(token), this.now());
  }
}
