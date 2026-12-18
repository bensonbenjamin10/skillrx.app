import { describe, expect, it } from 'vitest';
import type { McpChangeStore, McpConfirmationRow, McpToolCallRecord } from '../repository/mcp-store';
import type { ApiCaller, ApiRequest } from './mcp-api';
import type { McpConfig } from './mcp-config';
import { ChangeExecutor } from './mcp-confirmations';
import { McpToolbox } from './mcp-toolbox.service';
import type { PreparedChange } from './mcp-tool-types';

class FakeChanges implements McpChangeStore {
  rows: Array<McpConfirmationRow & { tokenHash: string }> = [];
  calls: McpToolCallRecord[] = [];
  async createConfirmation(i: Parameters<McpChangeStore['createConfirmation']>[0]) {
    this.rows.push({ ...i, id: crypto.randomUUID(), usedAt: null, finishedAt: null, outcome: null, result: null });
  }
  async findConfirmation(h: string) {
    return this.rows.find((r) => r.tokenHash === h) ?? null;
  }
  async claim(id: string, doctorId: string, now: Date) {
    const r = this.rows.find((x) => x.id === id && x.doctorId === doctorId && !x.usedAt && x.expiresAt > now);
    if (!r) return false;
    r.usedAt = now;
    return true;
  }
  async finish(id: string, outcome: 'committed' | 'failed', result: Record<string, unknown>, now: Date) {
    Object.assign(this.rows.find((x) => x.id === id)!, { outcome, result, finishedAt: now });
  }
  async record(c: McpToolCallRecord) {
    this.calls.push(c);
  }
  async sweep() {}
}

class FakeApi implements ApiCaller {
  seen: ApiRequest[] = [];
  constructor(private readonly status = 200) {}
  async call(req: ApiRequest) {
    this.seen.push(req);
    return this.status === 200 ? { status: 200, body: {} } : { status: this.status, body: { error: { code: 'CONFLICT', message: 'The draft changed.' } } };
  }
}

const ME = '00000000-0000-4000-8000-000000000001';
const S = { doctorId: ME, grantId: null };
const prepared: PreparedChange = {
  headline: 'Discard the draft',
  facts: [],
  impact: 'Nobody sees it.',
  warnings: [],
  undo: null,
  steps: [{ method: 'DELETE', path: '/v1/admin/content/topics/t/draft', label: 'Discard' }],
};

function setup(status = 200) {
  let now = new Date('2026-12-10T10:00:00Z');
  const store = new FakeChanges();
  const ex = new ChangeExecutor(store, () => now);
  return { store, ex, api: new FakeApi(status), tick: (ms: number) => (now = new Date(now.getTime() + ms)) };
}

describe('ChangeExecutor', () => {
  it('stores only hashes, commits once, and a replay reports the earlier outcome without calling again', async () => {
    const { store, ex, api } = setup();
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 'discard_topic_draft', tier: 'draft', prepared });
    expect(JSON.stringify(store.rows)).not.toContain(p.confirmationId);
    expect(p.typedCode).toBeNull();
    expect((await ex.confirm(api, S, { confirmationId: p.confirmationId })).status).toBe('committed');
    const again = await ex.confirm(api, S, { confirmationId: p.confirmationId });
    expect([again.status, again.replayed]).toEqual(['committed', true]);
    expect(api.seen).toHaveLength(1);
  });

  it('another admin’s confirmation reads as unknown; an old one has expired', async () => {
    const { ex, api, tick } = setup();
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 't', tier: 'draft', prepared });
    await expect(ex.confirm(api, { doctorId: '00000000-0000-4000-8000-000000000002', grantId: null }, { confirmationId: p.confirmationId })).rejects.toMatchObject({ code: 'MCP_CONFIRMATION_UNKNOWN' });
    tick(10 * 60_000 + 1);
    await expect(ex.confirm(api, S, { confirmationId: p.confirmationId })).rejects.toMatchObject({ code: 'MCP_CONFIRMATION_EXPIRED' });
    expect(api.seen).toHaveLength(0);
  });

  it('an irreversible change needs its code; a missing code is refused, a wrong one cancels the preview for good', async () => {
    const { ex, api } = setup();
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 'withdraw_topic', tier: 'irreversible', prepared });
    expect(p.typedCode).toMatch(/^\d{4}$/);
    expect(p.cardKey).toBeNull();
    await expect(ex.confirm(api, S, { confirmationId: p.confirmationId })).rejects.toMatchObject({ code: 'MCP_TYPED_CODE_NEEDED' });
    await expect(ex.confirm(api, S, { confirmationId: p.confirmationId, typedCode: p.typedCode === '1234' ? '4321' : '1234' })).rejects.toMatchObject({ code: 'MCP_TYPED_CODE_WRONG' });
    const replay = await ex.confirm(api, S, { confirmationId: p.confirmationId, typedCode: p.typedCode! });
    expect([replay.status, replay.replayed]).toEqual(['failed', true]);
    const q = await ex.preview({ doctorId: ME, grantId: null, tool: 'withdraw_topic', tier: 'irreversible', prepared });
    expect((await ex.confirm(api, S, { confirmationId: q.confirmationId, typedCode: q.typedCode! })).status).toBe('committed');
    expect(api.seen).toHaveLength(1);
  });

  it('a change learners will see is refused on the model’s word alone; the card’s key or the typed code confirms it', async () => {
    const { ex, api } = setup();
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 'publish_topic', tier: 'live', prepared });
    expect(p.cardKey).toMatch(/^mcpck_/);
    expect(p.typedCode).toMatch(/^\d{4}$/);
    // The model only has the confirmation id: refused, and the preview stays usable for the admin's card.
    await expect(ex.confirm(api, S, { confirmationId: p.confirmationId })).rejects.toMatchObject({ code: 'MCP_CONFIRM_ON_CARD' });
    expect(api.seen).toHaveLength(0);
    expect((await ex.confirm(api, S, { confirmationId: p.confirmationId, cardKey: p.cardKey! })).status).toBe('committed');
    const q = await ex.preview({ doctorId: ME, grantId: null, tool: 'publish_topic', tier: 'live', prepared });
    expect((await ex.confirm(api, S, { confirmationId: q.confirmationId, typedCode: q.typedCode! })).status).toBe('committed');
    const r = await ex.preview({ doctorId: ME, grantId: null, tool: 'publish_topic', tier: 'live', prepared });
    await expect(ex.confirm(api, S, { confirmationId: r.confirmationId, cardKey: 'mcpck_guess' })).rejects.toMatchObject({ code: 'MCP_CARD_KEY_WRONG' });
    expect((await ex.confirm(api, S, { confirmationId: r.confirmationId, cardKey: r.cardKey! })).status).toBe('failed'); // cancelled for good
    expect(api.seen).toHaveLength(2);
  });

  it('a confirmation works only on the connection that previewed it', async () => {
    const { ex, api } = setup();
    const grantId = crypto.randomUUID();
    const p = await ex.preview({ doctorId: ME, grantId, tool: 't', tier: 'draft', prepared });
    await expect(ex.confirm(api, { doctorId: ME, grantId: crypto.randomUUID() }, { confirmationId: p.confirmationId })).rejects.toMatchObject({ code: 'MCP_CONFIRMATION_UNKNOWN' });
    expect((await ex.confirm(api, { doctorId: ME, grantId }, { confirmationId: p.confirmationId })).status).toBe('committed');
  });

  it('a route’s refusal fails the change with the route’s own code', async () => {
    const { ex, api } = setup(409);
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 't', tier: 'draft', prepared });
    const out = await ex.confirm(api, S, { confirmationId: p.confirmationId });
    expect([out.status, out.error?.code]).toEqual(['failed', 'CONFLICT']);
  });

  it('a change of many steps stops at the first refusal, counts what ran and names the failed step', async () => {
    const { ex } = setup();
    let n = 0;
    const api: ApiCaller = { call: async () => (++n === 2 ? { status: 409, body: { error: { code: 'CONFLICT', message: 'The draft changed.' } } } : { status: 200, body: {} }) };
    const many = { ...prepared, steps: ['a', 'b', 'c'].map((s) => ({ method: 'POST' as const, path: `/v1/admin/content/topics/${s}/publish`, label: `Publish ${s}` })) };
    const p = await ex.preview({ doctorId: ME, grantId: null, tool: 't', tier: 'draft', prepared: many });
    const out = await ex.confirm(api, S, { confirmationId: p.confirmationId });
    expect([out.status, out.done, out.total, out.error]).toEqual(['failed', 1, 3, { code: 'CONFLICT', message: 'Publish b: The draft changed.' }]);
    expect(n).toBe(2);
  });

  it('refuses to store a step outside /v1', async () => {
    const { ex } = setup();
    const bad = { ...prepared, steps: [{ method: 'POST' as const, path: '/v1/admin/../../oauth/token', label: 'x' }] };
    await expect(ex.preview({ doctorId: ME, grantId: null, tool: 't', tier: 'draft', prepared: bad })).rejects.toMatchObject({ code: 'MCP_PATH_REFUSED' });
  });
});

describe('McpToolbox', () => {
  const config = (writesEnabled: boolean): McpConfig => ({ enabled: true, writesEnabled, publicApiUrl: null, learnerWebUrl: 'http://localhost:8081', allowLocalRedirects: true, appEnv: 'local', argsKey: 'k' });
  const session = (api: ApiCaller) => ({ doctorId: ME, grantId: crypto.randomUUID(), clientName: 'Claude', api, traceId: 'trace-0001' });

  it('lists reads only while writes are off, and refuses a write tool called by name', async () => {
    const store = new FakeChanges();
    const box = new McpToolbox(new ChangeExecutor(store, () => new Date()), store, config(false));
    const names = box.listing().map((t) => t.name);
    expect(names).toContain('get_topic_draft');
    expect(names).not.toContain('publish_topic');
    expect(names).not.toContain('confirm_change');
    const r = await box.call(session(new FakeApi()), 'publish_topic', { slug: 'x', note: 'ok' });
    expect(r.isError).toBe(true);
    expect(store.calls[0]).toMatchObject({ tool: 'publish_topic', outcome: 'refused', errorCode: 'MCP_UNKNOWN_TOOL', traceId: 'trace-0001' });
  });

  it('every listed tool links the card, and a write is annotated as a preview with confirm_change as the write', () => {
    const store = new FakeChanges();
    const tools = new McpToolbox(new ChangeExecutor(store, () => new Date()), store, config(true)).listing();
    for (const t of tools) expect(t._meta['openai/outputTemplate']).toBe('ui://skillrx-admin/card-v1.html');
    expect(tools.find((t) => t.name === 'confirm_change')?.annotations.destructiveHint).toBe(true);
    expect(tools.find((t) => t.name === 'withdraw_topic')?.description).toMatch(/only PREVIEWS/);
  });

  it('bad input is refused in words and logged with a hash of the arguments, never the arguments', async () => {
    const store = new FakeChanges();
    const box = new McpToolbox(new ChangeExecutor(store, () => new Date()), store, config(true));
    const r = await box.call(session(new FakeApi()), 'get_topic_draft', { slug: 'Not A Slug' });
    expect([r.isError, r.content[0]!.text]).toEqual([true, expect.stringMatching(/slug/)]);
    expect(store.calls[0]!.argsHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(store.calls[0])).not.toContain('Not A Slug');
  });
});
