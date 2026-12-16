import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import { type ChangeTier, CONFIRMATION_TTL_MS, SWEEP_EVERY_MS } from '../domain/mcp-policy';
import { MCP_CHANGE_STORE, type McpChangeStore } from '../repository/mcp-store';
import { type ApiCaller, errorOf, pathAllowed } from './mcp-api';
import { fourDigitCode, newSecret, sha256 } from './mcp-crypto';
import { type Clock, MCP_CLOCK } from './mcp-oauth.service';
import { type PreparedChange, ToolRefusal } from './mcp-tool-types';

export interface ChangeOutcome {
  status: 'committed' | 'failed';
  tier: ChangeTier;
  headline: string;
  done: number;
  total: number;
  error: { code: string; message: string } | null;
  after: { tool: string; args: Record<string, unknown> } | null;
  /** True when this confirmation had already run: the earlier outcome, nothing done again. */
  replayed: boolean;
}

/** What proves a person (not the model) said yes: the card's key, sent by the card's button, or the code typed from it. */
export interface ConfirmInput {
  confirmationId: string;
  typedCode?: string;
  cardKey?: string;
}

/**
 * Previews and commits writes (ADR-0004). A preview stores the exact steps under a single-use, 10-minute
 * confirmation bound to the admin and the connection; confirming claims it once and runs the steps through the same
 * admin routes the app would call.
 *
 * What a confirm needs, by tier. *draft*: the confirmation id (the model may confirm after the admin's "yes" in chat).
 * *live* (learners will see it): also the card key, which reaches only the card (the result's `_meta`) and which its
 * Confirm button sends, or the 4-digit code the card shows, typed by the admin where the button cannot call back.
 * *irreversible*: the typed code. A wrong key or code cancels the preview, so neither can be guessed by trying; a
 * missing one is refused without cancelling, so a model that jumps ahead does not spoil the admin's card.
 */
@Injectable()
export class ChangeExecutor {
  private lastSweep = 0;

  constructor(
    @Inject(MCP_CHANGE_STORE) private readonly store: McpChangeStore,
    @Inject(MCP_CLOCK) private readonly now: Clock,
  ) {}

  /** Old confirmations are deleted on the preview path, at most every 10 minutes per process, never in its way. */
  private sweepSoon(): void {
    const now = this.now();
    if (now.getTime() - this.lastSweep < SWEEP_EVERY_MS) return;
    this.lastSweep = now.getTime();
    this.store.sweep(now).catch((e: unknown) => log.warn('MCP_SWEEP_FAILED', 'could not sweep old confirmations', { error: e instanceof Error ? e.message : String(e) }));
  }

  async preview(input: { doctorId: string; grantId: string | null; tool: string; tier: ChangeTier; prepared: PreparedChange }) {
    const { prepared } = input;
    if (prepared.steps.length === 0) throw new ToolRefusal('MCP_NOTHING_TO_CHANGE', 'Nothing would change, so there is nothing to confirm.');
    for (const s of prepared.steps) if (!pathAllowed(s.path)) throw new ToolRefusal('MCP_PATH_REFUSED', `Refused a step to ${s.path}.`);
    this.sweepSoon();
    const token = newSecret('mcpcf');
    const typedCode = input.tier === 'draft' ? null : fourDigitCode();
    const cardKey = input.tier === 'live' ? newSecret('mcpck') : null;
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
      cardKeyHash: cardKey ? sha256(`${token}:card:${cardKey}`) : null,
      expiresAt,
    });
    return { confirmationId: token, expiresAt: expiresAt.toISOString(), typedCode, cardKey };
  }

  /** Cancels a preview for good (a wrong key or code), so the next try cannot be a guess. */
  private async cancel(id: string, doctorId: string, code: string, message: string): Promise<never> {
    if (await this.store.claim(id, doctorId, this.now())) await this.store.finish(id, 'failed', { done: 0, error: { code, message } }, this.now());
    throw new ToolRefusal(code, `${message}, so this preview is cancelled. Nothing changed. Ask for the change again.`);
  }

  async confirm(api: ApiCaller, session: { doctorId: string; grantId: string | null }, input: ConfirmInput): Promise<ChangeOutcome> {
    const { doctorId } = session;
    const row = await this.store.findConfirmation(sha256(input.confirmationId));
    // Someone else's confirmation, or one previewed on another connection, reads exactly like a missing one.
    if (!row || row.doctorId !== doctorId || (row.grantId !== null && row.grantId !== session.grantId))
      throw new ToolRefusal('MCP_CONFIRMATION_UNKNOWN', 'That confirmation was not found. Ask for the change again.');
    const outcome = (status: ChangeOutcome['status'], done: number, error: ChangeOutcome['error'], replayed: boolean): ChangeOutcome => ({
      status,
      tier: row.tier,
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
    await this.checkPersonSaidYes(row, input);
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
        // In a change of many steps, name the one that failed ("Publish gout v1: ...").
        if (row.steps.length > 1) error = { ...error, message: `${step.label}: ${error.message}` };
        await this.store.finish(row.id, 'failed', { done, error }, this.now());
        return outcome('failed', done, error, false);
      }
      done += 1;
    }
    await this.store.finish(row.id, 'committed', { done, error: null }, this.now());
    return outcome('committed', done, null, false);
  }

  /** The tier's proof that a person confirmed (see the class comment). Draft needs none beyond the id. */
  private async checkPersonSaidYes(row: { id: string; doctorId: string; tier: ChangeTier; typedCodeHash: string | null; cardKeyHash: string | null }, input: ConfirmInput) {
    if (row.tier === 'draft') return;
    const typed = input.typedCode?.trim();
    const key = row.tier === 'live' ? input.cardKey?.trim() : undefined;
    if (!typed && !key)
      throw new ToolRefusal(
        row.tier === 'live' ? 'MCP_CONFIRM_ON_CARD' : 'MCP_TYPED_CODE_NEEDED',
        row.tier === 'live'
          ? 'Only the admin can confirm this change: with the button on the card, or by typing the code the card shows. You cannot confirm it for them.'
          : 'This cannot be undone, so the admin types the code the card shows. You cannot confirm it for them.',
      );
    if (key && row.cardKeyHash !== null && sha256(`${input.confirmationId}:card:${key}`) === row.cardKeyHash) return;
    if (typed && row.typedCodeHash !== null && sha256(`${input.confirmationId}:${typed}`) === row.typedCodeHash) return;
    await this.cancel(row.id, row.doctorId, key && !typed ? 'MCP_CARD_KEY_WRONG' : 'MCP_TYPED_CODE_WRONG', key && !typed ? 'That is not this card’s key' : 'That code is not the one on the card');
  }
}
