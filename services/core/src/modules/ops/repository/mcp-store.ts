import type { ChangeTier, McpTier } from '../domain/mcp-policy';

/**
 * The admin connector's storage ports (ADR-0004). Every secret crosses them as a SHA-256 hash, never in the clear.
 * Implemented by Drizzle (`mcp-*.repository.ts`) and by in-memory fakes in the unit tests.
 */

export interface McpClientRow {
  id: string;
  clientName: string;
  redirectUris: string[];
}

export interface McpAuthorizationRow {
  id: string;
  clientId: string;
  clientName: string;
  redirectUri: string;
  codeChallenge: string;
  state: string | null;
  expiresAt: Date;
  doctorId: string | null;
  decision: 'allowed' | 'denied' | null;
  codeExpiresAt: Date | null;
  codeUsedAt: Date | null;
}

export interface McpGrantAuth {
  grantId: string;
  doctorId: string;
  clientName: string;
}

export interface IssuedTokens {
  accessHash: string;
  accessExpiresAt: Date;
  refreshHash: string;
  refreshExpiresAt: Date;
}

export interface McpConnectionRow {
  id: string;
  clientName: string;
  redirectUri: string;
  createdAt: Date;
  lastUsedAt: Date | null;
}

export interface McpOAuthStore {
  registerClient(row: McpClientRow): Promise<void>;
  findClient(id: string): Promise<McpClientRow | null>;
  createAuthorization(input: { clientId: string; redirectUri: string; codeChallenge: string; state: string | null; resource: string | null; expiresAt: Date }): Promise<string>;
  findAuthorization(id: string): Promise<McpAuthorizationRow | null>;
  /** Records the answer once; false if it was already answered or has expired. */
  decide(input: { id: string; doctorId: string; decision: 'allowed' | 'denied'; codeHash: string | null; codeExpiresAt: Date | null; now: Date }): Promise<boolean>;
  /** Marks the code used and returns its request: at most once, and only before it expires. */
  consumeCode(codeHash: string, now: Date): Promise<McpAuthorizationRow | null>;
  createGrant(input: { doctorId: string; clientId: string } & IssuedTokens): Promise<string>;
  /** The old refresh hash stops working in the same statement that stores the new pair; bound to its client. */
  rotateRefresh(oldRefreshHash: string, next: IssuedTokens, now: Date, clientId: string | null): Promise<McpGrantAuth | null>;
  authenticate(accessHash: string, now: Date): Promise<McpGrantAuth | null>;
  listConnections(doctorId: string, now: Date): Promise<McpConnectionRow[]>;
  revoke(input: { grantId: string; doctorId: string; now: Date }): Promise<boolean>;
  /** RFC 7009: ends the grant holding this access or refresh token, if any. */
  revokeByTokenHash(tokenHash: string, now: Date): Promise<void>;
}

/** One admin call a confirmed change makes, fixed at preview time. */
export interface ChangeStep {
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  body?: unknown;
  /** Words for the result card ("Publish version 3 of fever-of-unknown-origin"). */
  label: string;
}

export interface McpConfirmationRow {
  id: string;
  doctorId: string;
  tool: string;
  tier: ChangeTier;
  steps: ChangeStep[];
  summary: { headline: string; after?: { tool: string; args: Record<string, unknown> } | null };
  typedCodeHash: string | null;
  expiresAt: Date;
  usedAt: Date | null;
  finishedAt: Date | null;
  outcome: 'committed' | 'failed' | null;
  result: Record<string, unknown> | null;
}

export interface McpToolCallRecord {
  doctorId: string;
  grantId: string | null;
  clientName: string;
  tool: string;
  tier: McpTier;
  phase: 'read' | 'preview' | 'commit';
  outcome: 'ok' | 'refused' | 'failed';
  argsHash: string;
  errorCode: string | null;
  durationMs: number;
  traceId: string;
}

export interface McpChangeStore {
  createConfirmation(input: {
    tokenHash: string;
    doctorId: string;
    grantId: string | null;
    tool: string;
    tier: ChangeTier;
    steps: ChangeStep[];
    summary: McpConfirmationRow['summary'];
    typedCodeHash: string | null;
    expiresAt: Date;
  }): Promise<void>;
  findConfirmation(tokenHash: string): Promise<McpConfirmationRow | null>;
  /** Claims an unused, unexpired confirmation for its own admin. False if anyone got there first. */
  claim(id: string, doctorId: string, now: Date): Promise<boolean>;
  finish(id: string, outcome: 'committed' | 'failed', result: Record<string, unknown>, now: Date): Promise<void>;
  record(call: McpToolCallRecord): Promise<void>;
}

export const MCP_OAUTH_STORE = Symbol('MCP_OAUTH_STORE');
export const MCP_CHANGE_STORE = Symbol('MCP_CHANGE_STORE');
