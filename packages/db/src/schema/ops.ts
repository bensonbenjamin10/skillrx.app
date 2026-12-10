import { sql } from 'drizzle-orm';
import { bigint, check, index, integer, jsonb, pgSchema, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/**
 * The ops context owns this schema. Today it holds the admin connector (ADR-0004): the OAuth state an AI app holds
 * for an admin, the single-use confirmations every write waits on, and the call log.
 *
 * NO SECRET IS STORED. Authorization codes, access and refresh tokens, confirmation ids and typed codes are random
 * strings handed out once; only their SHA-256 lands here, so a leaked row cannot be replayed. `doctor_id` is
 * identity's id, carried without a foreign key: contexts never join each other's tables.
 */
export const ops = pgSchema('ops');

/** A registered AI app (RFC 7591). Public clients only (PKCE, no secret); redirects are exact allowlisted URLs. */
export const mcpClients = ops.table('mcp_clients', {
  id: text('id').primaryKey(),
  clientName: text('client_name').notNull(),
  redirectUris: text('redirect_uris').array().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * One authorization request, from /oauth/authorize until its code is exchanged. The consent page reads it by id, the
 * admin allows or denies it, and an allow mints a one-time code (hash only) that expires in minutes.
 */
export const mcpAuthorizations = ops.table(
  'mcp_authorizations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: text('client_id').notNull().references(() => mcpClients.id, { onDelete: 'cascade' }),
    redirectUri: text('redirect_uri').notNull(),
    codeChallenge: text('code_challenge').notNull(),
    state: text('state'),
    resource: text('resource'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    doctorId: uuid('doctor_id'),
    decision: text('decision'),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    codeHash: text('code_hash'),
    codeExpiresAt: timestamp('code_expires_at', { withTimezone: true }),
    codeUsedAt: timestamp('code_used_at', { withTimezone: true }),
    /** The browser that started the request, for the consent card: "Chrome on macOS" and a masked IP. Never the raw header. */
    userAgent: text('user_agent'),
    ipHint: text('ip_hint'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('mcp_authorizations_code_hash_uq').on(t.codeHash),
    index('mcp_authorizations_client_idx').on(t.clientId, t.createdAt),
    check('mcp_authorizations_decision_chk', sql`${t.decision} is null or ${t.decision} in ('allowed', 'denied')`),
  ],
);

/**
 * A live connection: one admin and one AI app. Access tokens last an hour, refresh tokens 30 days and rotate on use
 * (the old hash moves to `mcp_retired_refresh` in the same transaction). Disconnecting sets `revoked_at`, which ends
 * both at once. `authorization_id` is the request whose code minted it, so replaying that code revokes it. The role is
 * not stored: it is re-read from identity on every call (and a grant whose doctor is no longer an admin is revoked).
 */
export const mcpGrants = ops.table(
  'mcp_grants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    clientId: text('client_id').notNull().references(() => mcpClients.id, { onDelete: 'cascade' }),
    authorizationId: uuid('authorization_id').references(() => mcpAuthorizations.id, { onDelete: 'set null' }),
    accessHash: text('access_hash').notNull(),
    accessExpiresAt: timestamp('access_expires_at', { withTimezone: true }).notNull(),
    refreshHash: text('refresh_hash').notNull(),
    refreshExpiresAt: timestamp('refresh_expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('mcp_grants_access_hash_uq').on(t.accessHash),
    uniqueIndex('mcp_grants_refresh_hash_uq').on(t.refreshHash),
    index('mcp_grants_doctor_idx').on(t.doctorId, t.createdAt),
    index('mcp_grants_authorization_idx').on(t.authorizationId),
  ],
);

/**
 * Refresh tokens a grant has rotated out (hash only). Presenting one again means the token was copied: the whole grant
 * is revoked (OAuth 2.1 §4.3.1 reuse detection). Rows older than a refresh token's life are swept.
 */
export const mcpRetiredRefresh = ops.table(
  'mcp_retired_refresh',
  {
    refreshHash: text('refresh_hash').primaryKey(),
    grantId: uuid('grant_id')
      .notNull()
      .references(() => mcpGrants.id, { onDelete: 'cascade' }),
    retiredAt: timestamp('retired_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('mcp_retired_refresh_grant_idx').on(t.grantId)],
);

/**
 * A previewed write waiting for the admin's yes. `steps` are the exact admin calls the change will make, fixed at
 * preview time, so a confirm cannot be steered to another change. Claimed at most once (`used_at`), only by the admin
 * and connection it was previewed for, within 10 minutes. A change learners will see also needs the card's key
 * (`card_key_hash`) or the 4-digit code; an irreversible one needs the code (`typed_code_hash`). Neither reaches the model.
 */
export const mcpConfirmations = ops.table(
  'mcp_confirmations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tokenHash: text('token_hash').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    grantId: uuid('grant_id').references(() => mcpGrants.id, { onDelete: 'cascade' }),
    tool: text('tool').notNull(),
    tier: text('tier').notNull(),
    steps: jsonb('steps').$type<unknown[]>().notNull(),
    summary: jsonb('summary').$type<Record<string, unknown>>().notNull(),
    typedCodeHash: text('typed_code_hash'),
    cardKeyHash: text('card_key_hash'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    outcome: text('outcome'),
    result: jsonb('result').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('mcp_confirmations_token_hash_uq').on(t.tokenHash),
    index('mcp_confirmations_doctor_idx').on(t.doctorId, t.createdAt),
    index('mcp_confirmations_expires_idx').on(t.expiresAt),
    check('mcp_confirmations_tier_chk', sql`${t.tier} in ('draft', 'live', 'irreversible')`),
    check('mcp_confirmations_outcome_chk', sql`${t.outcome} is null or ${t.outcome} in ('committed', 'failed')`),
  ],
);

/**
 * Every tool call, append-only: who, through which app, which tool, a hash of its arguments, what happened, the trace
 * id. The change itself is audited where it lands (the owning context's audit, written by the route the tool called);
 * this row says it came through an AI app. Arguments are hashed, never stored: a note body has no place in a log.
 */
export const mcpToolCalls = ops.table(
  'mcp_tool_calls',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    doctorId: uuid('doctor_id').notNull(),
    grantId: uuid('grant_id').references(() => mcpGrants.id, { onDelete: 'set null' }),
    clientName: text('client_name').notNull(),
    tool: text('tool').notNull(),
    tier: text('tier').notNull(),
    phase: text('phase').notNull(),
    outcome: text('outcome').notNull(),
    argsHash: text('args_hash').notNull(),
    errorCode: text('error_code'),
    durationMs: integer('duration_ms').notNull(),
    traceId: text('trace_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('mcp_tool_calls_doctor_idx').on(t.doctorId, t.createdAt),
    check('mcp_tool_calls_phase_chk', sql`${t.phase} in ('read', 'preview', 'commit')`),
    check('mcp_tool_calls_outcome_chk', sql`${t.outcome} in ('ok', 'refused', 'failed')`),
  ],
);
