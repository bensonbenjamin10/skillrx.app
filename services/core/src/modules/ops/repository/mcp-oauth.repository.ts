import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { mcpAuthorizations, mcpClients, mcpGrants } from '@skillrx/db/schema/ops';
import { and, desc, eq, gt, isNull, or } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { IssuedTokens, McpAuthorizationRow, McpClientRow, McpConnectionRow, McpGrantAuth, McpOAuthStore } from './mcp-store';

const authorizationCols = {
  id: mcpAuthorizations.id,
  clientId: mcpAuthorizations.clientId,
  clientName: mcpClients.clientName,
  redirectUri: mcpAuthorizations.redirectUri,
  codeChallenge: mcpAuthorizations.codeChallenge,
  state: mcpAuthorizations.state,
  expiresAt: mcpAuthorizations.expiresAt,
  doctorId: mcpAuthorizations.doctorId,
  decision: mcpAuthorizations.decision,
  codeExpiresAt: mcpAuthorizations.codeExpiresAt,
  codeUsedAt: mcpAuthorizations.codeUsedAt,
};

/** Drizzle adapter for the connector's OAuth state (ADR-0004). Hashes in, hashes out: never a secret. */
@Injectable()
export class DrizzleMcpOAuthStore implements McpOAuthStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}
  private get db() {
    return this.handle.db;
  }

  async registerClient(row: McpClientRow): Promise<void> {
    await this.db.insert(mcpClients).values(row);
  }

  async findClient(id: string): Promise<McpClientRow | null> {
    const [row] = await this.db
      .select({ id: mcpClients.id, clientName: mcpClients.clientName, redirectUris: mcpClients.redirectUris })
      .from(mcpClients)
      .where(eq(mcpClients.id, id));
    return row ?? null;
  }

  async createAuthorization(input: Parameters<McpOAuthStore['createAuthorization']>[0]): Promise<string> {
    const [row] = await this.db.insert(mcpAuthorizations).values(input).returning({ id: mcpAuthorizations.id });
    return row!.id;
  }

  async findAuthorization(id: string): Promise<McpAuthorizationRow | null> {
    const [row] = await this.db
      .select(authorizationCols)
      .from(mcpAuthorizations)
      .innerJoin(mcpClients, eq(mcpClients.id, mcpAuthorizations.clientId))
      .where(eq(mcpAuthorizations.id, id));
    if (!row) return null;
    const decision = row.decision === 'allowed' || row.decision === 'denied' ? row.decision : null;
    return { ...row, decision };
  }

  async decide(input: Parameters<McpOAuthStore['decide']>[0]): Promise<boolean> {
    const rows = await this.db
      .update(mcpAuthorizations)
      .set({ doctorId: input.doctorId, decision: input.decision, decidedAt: input.now, codeHash: input.codeHash, codeExpiresAt: input.codeExpiresAt })
      .where(and(eq(mcpAuthorizations.id, input.id), isNull(mcpAuthorizations.decision), gt(mcpAuthorizations.expiresAt, input.now)))
      .returning({ id: mcpAuthorizations.id });
    return rows.length === 1;
  }

  async consumeCode(codeHash: string, now: Date): Promise<McpAuthorizationRow | null> {
    const [claimed] = await this.db
      .update(mcpAuthorizations)
      .set({ codeUsedAt: now })
      .where(
        and(
          eq(mcpAuthorizations.codeHash, codeHash),
          eq(mcpAuthorizations.decision, 'allowed'),
          isNull(mcpAuthorizations.codeUsedAt),
          gt(mcpAuthorizations.codeExpiresAt, now),
        ),
      )
      .returning({ id: mcpAuthorizations.id });
    return claimed ? this.findAuthorization(claimed.id) : null;
  }

  async createGrant(input: { doctorId: string; clientId: string } & IssuedTokens): Promise<string> {
    const [row] = await this.db.insert(mcpGrants).values(input).returning({ id: mcpGrants.id });
    return row!.id;
  }

  async rotateRefresh(oldRefreshHash: string, next: IssuedTokens, now: Date, clientId: string | null): Promise<McpGrantAuth | null> {
    const [row] = await this.db
      .update(mcpGrants)
      .set({ ...next, lastUsedAt: now })
      .where(
        and(
          eq(mcpGrants.refreshHash, oldRefreshHash),
          clientId === null ? undefined : eq(mcpGrants.clientId, clientId),
          isNull(mcpGrants.revokedAt),
          gt(mcpGrants.refreshExpiresAt, now),
        ),
      )
      .returning({ grantId: mcpGrants.id, doctorId: mcpGrants.doctorId, clientId: mcpGrants.clientId });
    if (!row) return null;
    const client = await this.findClient(row.clientId);
    return { grantId: row.grantId, doctorId: row.doctorId, clientName: client?.clientName ?? 'AI app' };
  }

  async authenticate(accessHash: string, now: Date): Promise<McpGrantAuth | null> {
    const [row] = await this.db
      .select({ grantId: mcpGrants.id, doctorId: mcpGrants.doctorId, clientName: mcpClients.clientName, lastUsedAt: mcpGrants.lastUsedAt })
      .from(mcpGrants)
      .innerJoin(mcpClients, eq(mcpClients.id, mcpGrants.clientId))
      .where(and(eq(mcpGrants.accessHash, accessHash), isNull(mcpGrants.revokedAt), gt(mcpGrants.accessExpiresAt, now)));
    if (!row) return null;
    // "Last used" is a hint for the connections list, not an audit fact: refreshed at most once a minute.
    if (!row.lastUsedAt || now.getTime() - row.lastUsedAt.getTime() > 60_000)
      await this.db.update(mcpGrants).set({ lastUsedAt: now }).where(eq(mcpGrants.id, row.grantId));
    return { grantId: row.grantId, doctorId: row.doctorId, clientName: row.clientName };
  }

  async listConnections(doctorId: string, now: Date): Promise<McpConnectionRow[]> {
    const rows = await this.db
      .select({
        id: mcpGrants.id,
        clientName: mcpClients.clientName,
        redirectUris: mcpClients.redirectUris,
        createdAt: mcpGrants.createdAt,
        lastUsedAt: mcpGrants.lastUsedAt,
      })
      .from(mcpGrants)
      .innerJoin(mcpClients, eq(mcpClients.id, mcpGrants.clientId))
      .where(and(eq(mcpGrants.doctorId, doctorId), isNull(mcpGrants.revokedAt), gt(mcpGrants.refreshExpiresAt, now)))
      .orderBy(desc(mcpGrants.createdAt))
      .limit(50);
    return rows.map(({ redirectUris, ...r }) => ({ ...r, redirectUri: redirectUris[0] ?? '' }));
  }

  async revoke(input: { grantId: string; doctorId: string; now: Date }): Promise<boolean> {
    const rows = await this.db
      .update(mcpGrants)
      .set({ revokedAt: input.now })
      .where(and(eq(mcpGrants.id, input.grantId), eq(mcpGrants.doctorId, input.doctorId), isNull(mcpGrants.revokedAt)))
      .returning({ id: mcpGrants.id });
    return rows.length === 1;
  }

  async revokeByTokenHash(tokenHash: string, now: Date): Promise<void> {
    await this.db
      .update(mcpGrants)
      .set({ revokedAt: now })
      .where(and(or(eq(mcpGrants.accessHash, tokenHash), eq(mcpGrants.refreshHash, tokenHash)), isNull(mcpGrants.revokedAt)));
  }
}
