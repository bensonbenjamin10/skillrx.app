import { Inject, Injectable } from '@nestjs/common';
import { z, ZodError } from 'zod';
import { capabilitiesFor, type McpTier } from '../domain/mcp-policy';
import { MCP_CHANGE_STORE, type McpChangeStore, type McpToolCallRecord } from '../repository/mcp-store';
import { ApiCallError, type ApiCaller } from './mcp-api';
import { MCP_CONFIG, type McpConfig } from './mcp-config';
import { type ChangeOutcome, ChangeExecutor } from './mcp-confirmations';
import { argsHash } from './mcp-crypto';
import type { McpCallResult, McpServerSpec, McpToolListing } from './mcp-endpoint';
import { type AdminTool, type CardView, ToolRefusal } from './mcp-tool-types';
import { ADMIN_TOOLS } from './mcp-tools';
import { CARD_MIME, CARD_URI, cardHtml } from './mcp-widget/card-html';

export interface McpSession {
  doctorId: string;
  grantId: string;
  clientName: string;
  api: ApiCaller;
  traceId: string;
}

export const CONFIRM_TOOL = 'confirm_change';
/** `_meta` keys carrying a change's code and the card's key to the card only: hosts keep `_meta` out of the model's context. */
export const TYPED_CODE_META = 'skillrx/typedCode';
export const CARD_KEY_META = 'skillrx/cardKey';
const ConfirmInput = z.object({
  confirmationId: z.string().min(20).max(100),
  typedCode: z.string().max(10).optional(),
  /** Sent by the card's Confirm button only; the model never has it. */
  cardKey: z.string().max(100).optional(),
});

const INSTRUCTIONS = `SkillRx admin runs SkillRx's content work for an admin doctor: books and chapters, topic drafts (import, check, replace, discard), the sign-off that publishes a note to learners, withdrawals, the audit trail, onboarding options and the API's health.
Every result is shown as a card. Reply in at most two lines and do not redraw the card as a table. Each result also gives you its rows as data with ids, for follow-ups.
Writes are two steps: a tool returns a PREVIEW card and nothing changes until the admin confirms. For a draft change, call confirm_change only after they clearly say yes to that preview. A publish (learners will see it) and a withdrawal are confirmed by the admin on the card, or by a code only the card shows that they type to you; never guess a code.
To import a note, read the topic's JSON file (content/<specialty>/<slug>.json) and pass the whole object as "document" to validate_topic, then import_topic_draft. Before publish_topic, show the draft with get_topic_draft (includeDocument: true to review it) and pass the contentHash the admin reviewed.
To import a book's contents, read its contents file (content/<specialty>/<book>.contents.json) and pass the whole file as "file" to import_book_contents, exactly as it is; SkillRx refuses any file but the reviewed one, so never retype, shorten or correct it. The admin confirms it on the card.
To check that doctors will find a note by the names they use, call try_library_find with those words: it lists what the Library's Find box lists. A note's other names take effect when it is published.
Account deletion: list_account_deletions shows doctors' requests. delete_doctor_account starts one only for a doctor who asked the SkillRx team from their own number; the admin gives you that number and confirms on the card. Never suggest or start a deletion yourself, and never look for a doctor by anything but the number the admin gave.`;

const json = (s: z.ZodType): Record<string, unknown> => {
  const out = z.toJSONSchema(s, { io: 'input', unrepresentable: 'any' }) as Record<string, unknown>;
  delete out.$schema;
  return out;
};

const meta = (invoking: string, invoked: string) => ({
  ui: { resourceUri: CARD_URI },
  'ui/resourceUri': CARD_URI,
  'openai/outputTemplate': CARD_URI,
  'openai/widgetAccessible': true,
  'openai/toolInvocation/invoking': invoking,
  'openai/toolInvocation/invoked': invoked,
});

/** The model's copy of the rows, as text: hosts keep `structuredContent` for the card only. Capped. */
const dataText = (data: unknown): string => {
  const t = JSON.stringify(data) ?? 'null';
  return `Data for you (the card already shows it to the admin): ${t.length > 60_000 ? `${t.slice(0, 60_000)}… (cut; ask for less)` : t}`;
};

const result = (text: string, view: CardView, opts: { data?: unknown; isError?: boolean; meta?: Record<string, unknown> } = {}): McpCallResult => ({
  content: [{ type: 'text', text }, ...(opts.data === undefined ? [] : [{ type: 'text' as const, text: dataText(opts.data) }])],
  structuredContent: { view },
  ...(opts.isError ? { isError: true } : {}),
  ...(opts.meta ? { _meta: opts.meta } : {}),
});

function describe(e: unknown): { code: string; message: string } {
  if (e instanceof ToolRefusal) return { code: e.code, message: e.message };
  if (e instanceof ZodError) return { code: 'MCP_BAD_INPUT', message: `Some details are missing or wrong: ${e.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ')}` };
  if (e instanceof ApiCallError) {
    const issues = e.issues.slice(0, 8).map((i) => `${i.path}: ${i.message}`).join('; ');
    if (e.status === 403) return { code: e.code, message: 'Your SkillRx account is not allowed to do this.' };
    if (e.status === 404) return { code: e.code, message: `SkillRx could not find that. ${e.message}` };
    return { code: e.code, message: issues ? `${e.message} (${issues})` : e.message };
  }
  return { code: 'MCP_INTERNAL', message: 'Something went wrong on SkillRx’s side. Nothing was changed by this step.' };
}

/**
 * What the connector serves to one admin (ADR-0004): the tools their role may use (only reads while writes are off),
 * the card resource, and each call, logged to `ops.mcp_tool_calls` with its trace id.
 */
@Injectable()
export class McpToolbox {
  private readonly tools: readonly AdminTool[] = ADMIN_TOOLS;

  constructor(
    @Inject(ChangeExecutor) private readonly executor: ChangeExecutor,
    @Inject(MCP_CHANGE_STORE) private readonly log: McpChangeStore,
    @Inject(MCP_CONFIG) private readonly config: McpConfig,
  ) {}

  /** Admins only reach here (the controller re-reads the role), so the capability check is defence in depth. */
  visible(): AdminTool[] {
    const caps = new Set(capabilitiesFor('admin'));
    return this.tools.filter((t) => caps.has(t.capability) && ((t.tier === 'read' && !t.spends) || this.config.writesEnabled));
  }

  listing(): McpToolListing[] {
    const tools = this.visible();
    const listed: McpToolListing[] = tools.map((t) => {
      // A tool that spends the admin's own allowance (ADR-0015) is a real action each time: never read-only, never repeatable.
      const spends = t.tier === 'read' && !!t.spends;
      return {
        name: t.name,
        title: t.title,
        description: t.tier === 'read' ? t.description : `${t.description} This only PREVIEWS the change in a card; nothing changes until the admin confirms.`,
        inputSchema: json(t.input),
        // A write tool's call only prepares a preview; confirm_change is the write.
        annotations: { title: t.title, readOnlyHint: !spends, destructiveHint: false, idempotentHint: t.tier === 'read' && !spends, openWorldHint: false },
        _meta: meta(spends ? 'Running it for real…' : t.tier === 'read' ? 'Reading SkillRx…' : 'Preparing a preview…', t.tier === 'read' ? 'Done' : 'Preview ready'),
      };
    });
    if (tools.some((t) => t.tier !== 'read'))
      listed.push({
        name: CONFIRM_TOOL,
        title: 'Confirm a previewed change',
        description:
          'Commits a change a preview card showed. Call it ONLY after the admin has clearly said to go ahead with that exact preview. For a publish, a withdrawal or the deletion of an account, the card’s own button confirms it without you; typedCode is the code the admin types from the card, and you never make one up.',
        inputSchema: json(ConfirmInput),
        annotations: { title: 'Confirm a previewed change', readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
        _meta: meta('Applying the change…', 'Change applied'),
      });
    return listed;
  }

  spec(session: McpSession): McpServerSpec {
    return {
      name: 'skillrx-admin',
      title: 'SkillRx admin',
      version: '1.0.0',
      instructions: INSTRUCTIONS,
      tools: () => this.listing(),
      callTool: (name, args) => this.call(session, name, args),
      resources: () => [{ uri: CARD_URI, name: 'SkillRx admin card', mimeType: CARD_MIME, description: 'Cards for SkillRx admin results and previews.' }],
      readResource: (uri) =>
        uri === CARD_URI
          ? {
              uri: CARD_URI,
              mimeType: CARD_MIME,
              text: cardHtml(),
              _meta: {
                ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: true },
                'openai/widgetCSP': { connect_domains: [], resource_domains: [] },
                'openai/widgetPrefersBorder': true,
                'openai/widgetDescription': 'SkillRx admin cards: topics, drafts, previews to confirm and results.',
              },
            }
          : null,
    };
  }

  async call(session: McpSession, name: string, args: Record<string, unknown>): Promise<McpCallResult> {
    const started = Date.now();
    let tier: McpTier = 'read';
    let phase: McpToolCallRecord['phase'] = 'read';
    const record = (outcome: McpToolCallRecord['outcome'], errorCode: string | null) =>
      this.log
        .record({
          doctorId: session.doctorId,
          grantId: session.grantId,
          clientName: session.clientName.slice(0, 100),
          tool: name.slice(0, 100),
          tier,
          phase,
          outcome,
          argsHash: argsHash(args, this.config.argsKey),
          errorCode,
          durationMs: Date.now() - started,
          traceId: session.traceId,
        })
        .catch(() => undefined);
    try {
      const visible = this.visible();
      if (name === CONFIRM_TOOL) {
        phase = 'commit';
        if (!visible.some((t) => t.tier !== 'read')) throw new ToolRefusal('MCP_WRITES_OFF', 'Changes through AI apps are switched off.');
        const input = ConfirmInput.parse(args);
        const out = await this.executor.confirm(session.api, { doctorId: session.doctorId, grantId: session.grantId }, input);
        tier = out.tier;
        await record(out.status === 'committed' ? 'ok' : 'failed', out.error?.code ?? null);
        return this.outcome(out, session);
      }
      const tool = visible.find((t) => t.name === name);
      if (!tool) throw new ToolRefusal('MCP_UNKNOWN_TOOL', `There is no tool called “${name}” you can use.`);
      tier = tool.tier;
      const input = tool.input.parse(args);
      if (tool.tier === 'read') {
        const r = await tool.run({ api: session.api, doctorId: session.doctorId }, input);
        await record('ok', null);
        return result(r.summary, r.view, { data: r.data ?? null });
      }
      phase = 'preview';
      const prepared = await tool.prepare({ api: session.api, doctorId: session.doctorId }, input);
      tier = prepared.tier ?? tool.tier;
      const { confirmationId, expiresAt, typedCode, cardKey } = await this.executor.preview({
        doctorId: session.doctorId,
        grantId: session.grantId,
        tool: tool.name,
        tier: tier as Exclude<McpTier, 'read'>,
        prepared,
      });
      await record('ok', null);
      const ask =
        tier === 'irreversible'
          ? ' This cannot be undone, so the admin types a code that only the card shows them; you cannot confirm it for them.'
          : tier === 'live'
            ? ' Only the admin can confirm this, with the button on the card; you cannot confirm it for them. If the card’s button does not work here, they type the code the card shows to you, and you pass it as typedCode.'
            : ` The admin confirms on the card; if they say yes in chat instead, call confirm_change with confirmationId ${confirmationId}.`;
      const view: CardView = { kind: 'confirm', title: prepared.headline, tier, ...(prepared.tierLabel ? { tierLabel: prepared.tierLabel } : {}), facts: prepared.facts, impact: prepared.impact, notes: prepared.warnings, undo: prepared.undo, confirmationId, expiresAt, needsCode: tier === 'irreversible' };
      return result(`Preview only, nothing has changed. ${prepared.headline}. ${prepared.impact}${prepared.warnings.length ? ` Note: ${prepared.warnings.join(' ')}` : ''}${ask} It expires in 10 minutes.`, view, {
        meta: typedCode ? { [TYPED_CODE_META]: typedCode, ...(cardKey ? { [CARD_KEY_META]: cardKey } : {}) } : undefined,
      });
    } catch (e) {
      const err = describe(e);
      await record(e instanceof ToolRefusal || e instanceof ZodError ? 'refused' : 'failed', err.code);
      return result(err.message, { kind: 'notice', title: 'Could not do that', tone: 'danger', notes: [err.message], code: err.code }, { isError: true });
    }
  }

  /** The result card; once committed, also the read card that shows the result. */
  private async outcome(o: ChangeOutcome, session: McpSession): Promise<McpCallResult> {
    let after: CardView | null = null;
    let data: unknown = undefined;
    let shows = '';
    const tool = o.after ? this.tools.find((t) => t.name === o.after!.tool) : undefined;
    if (o.status === 'committed' && tool?.tier === 'read') {
      try {
        const r = await tool.run({ api: session.api, doctorId: session.doctorId }, tool.input.parse(o.after!.args));
        after = r.view;
        data = r.data;
        shows = ` ${r.summary}`;
      } catch {
        after = null;
      }
    }
    const done = o.status === 'committed';
    const text = done ? `Done${o.replayed ? ' (already applied earlier)' : ''}: ${o.headline}.${shows}` : o.done > 0
        ? `Stopped after ${o.done} of ${o.total}: ${o.error?.message ?? 'unknown error'}. The first ${o.done} were applied; nothing after them was changed.`
        : `Not done: ${o.error?.message ?? 'unknown error'}. Nothing else was changed.`;
    const view: CardView = { kind: 'notice', title: done ? 'Done' : o.done > 0 ? `Stopped after ${o.done} of ${o.total}` : 'Not done', subtitle: o.headline, tone: done ? 'good' : 'danger', notes: o.error ? [o.error.message] : [], after };
    return result(text, view, { data, isError: !done });
  }
}
