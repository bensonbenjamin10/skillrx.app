import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { mcpConfirmations, mcpToolCalls } from '@skillrx/db/schema/ops';
import { and, eq, gt, isNull, lt } from 'drizzle-orm';
import { SWEEP_GRACE_MS } from '../domain/mcp-policy';
import { DB } from '../../../platform/database.module';
import type { ChangeStep, McpChangeStore, McpConfirmationRow, McpToolCallRecord } from './mcp-store';

/** Drizzle adapter for previewed changes and the call log (ADR-0004). */
@Injectable()
export class DrizzleMcpChangeStore implements McpChangeStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}
  private get db() {
    return this.handle.db;
  }

  async createConfirmation(input: Parameters<McpChangeStore['createConfirmation']>[0]): Promise<void> {
    await this.db.insert(mcpConfirmations).values({ ...input, steps: input.steps as unknown[], summary: { ...input.summary } });
  }

  async findConfirmation(tokenHash: string): Promise<McpConfirmationRow | null> {
    const [row] = await this.db.select().from(mcpConfirmations).where(eq(mcpConfirmations.tokenHash, tokenHash));
    if (!row) return null;
    const tier = row.tier === 'irreversible' || row.tier === 'live' ? row.tier : 'draft';
    const outcome = row.outcome === 'committed' || row.outcome === 'failed' ? row.outcome : null;
    return {
      id: row.id,
      doctorId: row.doctorId,
      grantId: row.grantId,
      tool: row.tool,
      tier,
      steps: row.steps as ChangeStep[],
      summary: row.summary as McpConfirmationRow['summary'],
      typedCodeHash: row.typedCodeHash,
      cardKeyHash: row.cardKeyHash,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
      finishedAt: row.finishedAt,
      outcome,
      result: row.result ?? null,
    };
  }

  async claim(id: string, doctorId: string, now: Date): Promise<boolean> {
    const rows = await this.db
      .update(mcpConfirmations)
      .set({ usedAt: now })
      .where(and(eq(mcpConfirmations.id, id), eq(mcpConfirmations.doctorId, doctorId), isNull(mcpConfirmations.usedAt), gt(mcpConfirmations.expiresAt, now)))
      .returning({ id: mcpConfirmations.id });
    return rows.length === 1;
  }

  async finish(id: string, outcome: 'committed' | 'failed', result: Record<string, unknown>, now: Date): Promise<void> {
    await this.db.update(mcpConfirmations).set({ outcome, result, finishedAt: now }).where(and(eq(mcpConfirmations.id, id), isNull(mcpConfirmations.finishedAt)));
  }

  async record(call: McpToolCallRecord): Promise<void> {
    await this.db.insert(mcpToolCalls).values(call);
  }

  async sweep(now: Date): Promise<void> {
    await this.db.delete(mcpConfirmations).where(lt(mcpConfirmations.expiresAt, new Date(now.getTime() - SWEEP_GRACE_MS)));
  }
}
