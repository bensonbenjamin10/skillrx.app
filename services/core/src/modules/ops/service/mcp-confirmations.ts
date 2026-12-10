import { Inject, Injectable } from '@nestjs/common';
import { type ChangeTier, CONFIRMATION_TTL_MS } from '../domain/mcp-policy';
import { MCP_CHANGE_STORE, type McpChangeStore } from '../repository/mcp-store';
import { type ApiCaller, errorOf, pathAllowed } from './mcp-api';
import { fourDigitCode, newSecret, sha256 } from './mcp-crypto';
import { type Clock, MCP_CLOCK } from './mcp-oauth.service';
import { type PreparedChange, ToolRefusal } from './mcp-tool-types';

export interface ChangeOutcome {
  status: 'committed' | 'failed';
  headline: string;
  done: number;
  total: number;
  error: { code: string; message: string } | null;
  after: { tool: string; args: Record<string, unknown> } | null;
  /** True when this confirmation had already run: the earlier outcome, nothing done again. */
  replayed: boolean;
}

/**
 * Previews and commits writes (ADR-0004). A preview stores the exact steps under a single-use, 10-minute
 * confirmation bound to the admin; confirming claims it once and runs the steps through the same admin routes the
 * app would call. An irreversible change also needs a 4-digit code that only the card shows; a wrong code cancels
 * the preview, so the code cannot be guessed by trying.
 */
@Injectable()
export class ChangeExecutor {
  constructor(
    @Inject(MCP_CHANGE_STORE) private readonly store: McpChangeStore,
    @Inject(MCP_CLOCK) private readonly now: Clock,
  ) {}

  async preview(input: { doctorId: string; grantId: string | null; tool: string; tier: ChangeTier; prepared: PreparedChange }) {
    const { prepared } = input;
    if (prepared.steps.length === 0) throw new ToolRefusal('MCP_NOTHING_TO_CHANGE', 'Nothing would change, so there is nothing to confirm.');
    for (const s of prepared.steps) if (!pathAllowed(s.path)) throw new ToolRefusal('MCP_PATH_REFUSED', `Refused a step to ${s.path}.`);
    const token = newSecret('mcpcf');
    const typedCode = input.tier === 'irreversible' ? fourDigitCode() : null;
    const expiresAt = new Date(this.now().getTime() + CONFIRMATION_TTL_MS);
    await this.store.createConfirmation({
      tokenHash: sha256(token),
      doctorId: input.doctorId,
      grantId: input.grantId,
      tool: input.tool,
      tier: input.tier,
      steps: prepared.steps,
      summary: { headline: prepared.headline, after: prepared.after ?? null },
      typedCodeHash: typedCode ? sha256(`${token}:${typedCode}`) : null,
      expiresAt,
    });
    return { confirmationId: token, expiresAt: expiresAt.toISOString(), typedCode };
  }

  async confirm(api: ApiCaller, doctorId: string, input: { confirmationId: string; typedCode?: string }): Promise<ChangeOutcome> {
    const row = await this.store.findConfirmation(sha256(input.confirmationId));
    // Someone else's confirmation reads exactly like a missing one.
    if (!row || row.doctorId !== doctorId)
      throw new ToolRefusal('MCP_CONFIRMATION_UNKNOWN', 'That confirmation was not found. Ask for the change again.');
    const outcome = (status: ChangeOutcome['status'], done: number, error: ChangeOutcome['error'], replayed: boolean): ChangeOutcome => ({
      status,
      headline: row.summary.headline,
      done,
      total: row.steps.length,
      error,
      after: status === 'committed' ? (row.summary.after ?? null) : null,
      replayed,
    });
    if (row.usedAt !== null) {
      const r = row.result as { done?: number; error?: ChangeOutcome['error'] } | null;
      if (row.outcome === null) throw new ToolRefusal('MCP_CONFIRMATION_RUNNING', 'This change is being applied. Check the topic again in a moment.');
      return outcome(row.outcome, r?.done ?? 0, r?.error ?? null, true);
    }
    if (row.expiresAt <= this.now())
      throw new ToolRefusal('MCP_CONFIRMATION_EXPIRED', 'This preview is more than 10 minutes old. Ask for the change again, so you confirm what is true now.');
    if (row.typedCodeHash !== null && sha256(`${input.confirmationId}:${(input.typedCode ?? '').trim()}`) !== row.typedCodeHash) {
      if (await this.store.claim(row.id, doctorId, this.now()))
        await this.store.finish(row.id, 'failed', { done: 0, error: { code: 'MCP_TYPED_CODE_WRONG', message: 'Wrong code' } }, this.now());
      throw new ToolRefusal('MCP_TYPED_CODE_WRONG', 'That code is not the one on the card, so this preview is cancelled. Nothing changed. Ask for the change again.');
    }
    if (!(await this.store.claim(row.id, doctorId, this.now())))
      throw new ToolRefusal('MCP_CONFIRMATION_USED', 'This preview was already confirmed or has expired. Ask for the change again.');
    let done = 0;
    for (const step of row.steps) {
      let error: ChangeOutcome['error'] = null;
      try {
        const res = await api.call({ method: step.method, path: step.path, body: step.body });
        if (res.status < 200 || res.status >= 300) {
          const e = errorOf(res);
          error = { code: e.code, message: e.message };
        }
      } catch (e) {
        error = { code: 'MCP_STEP_FAILED', message: e instanceof Error ? e.message : String(e) };
      }
      if (error) {
        await this.store.finish(row.id, 'failed', { done, error }, this.now());
        return outcome('failed', done, error, false);
      }
      done += 1;
    }
    await this.store.finish(row.id, 'committed', { done, error: null }, this.now());
    return outcome('committed', done, null, false);
  }
}
