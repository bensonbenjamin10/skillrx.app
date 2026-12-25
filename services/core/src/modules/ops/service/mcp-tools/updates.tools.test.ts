import type { AdminUpdateDetail, ClaimCheck } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { updateDoc } from '../../../../../test/fixtures/update';
import type { ApiCaller, ApiRequest } from '../mcp-api';
import { UPDATE_TOOLS } from './updates.tools';

const ID = '00000000-0000-4000-8000-000000000001';
const HASH = 'a'.repeat(64);
const claim = (id: string, state: ClaimCheck['state']): ClaimCheck => ({ id, state, text: `Claim ${id}`, why: 'Not found', quote: null, url: null, sourceName: 'WHO' });
const detail = (claims: ClaimCheck[], o: Partial<AdminUpdateDetail> = {}): AdminUpdateDetail =>
  ({ id: ID, slug: 'sepsis', title: 'Sepsis', specialties: ['general-medicine'], sourceName: 'WHO', publishedOn: '2026-12-11', origin: 'engine', draft: null, live: null, withdrawn: null, review: { hash: HASH, secondReading: 'done', unseen: [{ where: 'Under the note shock, once it is live', words: 'What the note says' }], article: { ...updateDoc('sepsis'), notes: [] }, claims }, ...o }) as unknown as AdminUpdateDetail;
const api = (d: AdminUpdateDetail, publicName: string | null = 'A. Rao, MD', calls: ApiRequest[] = []): ApiCaller => ({
  call: async (r) => (calls.push(r), { status: 200, body: r.path === '/v1/me' ? { publicName } : r.path.endsWith('update-questions') ? { questions: [] } : d }),
});
const prepare = (name: string, d: AdminUpdateDetail, input: object, as?: string | null) => {
  const tool = UPDATE_TOOLS.find((t) => t.name === name)!;
  if (!('prepare' in tool)) throw new Error(`${name} is a write`);
  return tool.prepare({ api: api(d, as), doctorId: 'admin' }, input as never);
};

describe('publish_update', () => {
  const ask = { id: ID, hash: HASH, seen: [] as string[] };
  it('previews one publish step of the exact draft, naming the doctor who checked it', async () => {
    const p = await prepare('publish_update', detail([claim('a', 'supported')]), ask);
    expect(p.facts[0]).toEqual({ label: 'Doctors will read', value: 'Checked by A. Rao, MD' });
    expect(p.steps).toMatchObject([{ method: 'POST', path: `/v1/admin/updates/${ID}/publish`, body: { hash: HASH, seen: [] } }]);
  });
  it('refuses a changed draft, a claim with no original, one not read yet, and an account with no name', async () => {
    await expect(prepare('publish_update', detail([]), { ...ask, hash: 'b'.repeat(64) })).rejects.toMatchObject({ code: 'MCP_HASH_CHANGED' });
    await expect(prepare('publish_update', detail([claim('a', 'unsourced')]), { ...ask, seen: ['a'] })).rejects.toMatchObject({ code: 'MCP_NO_ORIGINAL' });
    await expect(prepare('publish_update', detail([claim('a', 'look')]), ask)).rejects.toMatchObject({ code: 'MCP_READ_FIRST' });
    await expect(prepare('publish_update', detail([]), ask, null)).rejects.toMatchObject({ code: 'MCP_NO_REVIEWER_NAME' });
    const reading = detail([claim('a', 'supported')]);
    reading.review!.secondReading = 'running';
    await expect(prepare('publish_update', reading, ask)).rejects.toMatchObject({ code: 'MCP_STILL_CHECKING' });
    expect((await prepare('publish_update', detail([claim('a', 'look')]), { ...ask, seen: ['a'] })).steps).toHaveLength(1);
  });
});

describe('get_update', () => {
  it('puts every line a doctor would read on the card, and says when the second reading was not made', async () => {
    const d = detail([claim('a', 'supported')]);
    d.review!.secondReading = 'missing';
    const tool = UPDATE_TOOLS.find((t) => t.name === 'get_update')!;
    if (!('run' in tool)) throw new Error('a read');
    const { view, summary } = await tool.run({ api: api(d), doctorId: 'admin' }, { id: ID } as never);
    const words = view.table!.rows.map((r) => r[1]);
    expect(words).toEqual(expect.arrayContaining(['Claim a', 'Give 250 mL at a time.', 'Look again', 'Drawing: a drip', 'What the note says']));
    expect(summary).toContain('second reading: could not be made');
    expect(view.tone).toBe('warn');
  });
});

describe('the other writes', () => {
  it('sign-off, withdrawal and an answer are live; a draft, a send-back and an engine run are not', () => {
    const tier = Object.fromEntries(UPDATE_TOOLS.map((t) => [t.name, t.tier]));
    expect(tier).toMatchObject({ publish_update: 'live', withdraw_update: 'live', answer_update_question: 'live', close_update_question: 'live', import_update_draft: 'draft', send_back_update: 'draft', run_update_engine: 'draft', list_updates: 'read' });
  });
  it('refuse what cannot be done: not an update, not live, a question no longer waiting', async () => {
    await expect(prepare('import_update_draft', detail([]), { document: { slug: 'x' } })).rejects.toMatchObject({ code: 'MCP_NOT_AN_UPDATE' });
    await expect(prepare('withdraw_update', detail([]), { id: ID, reason: 'Wrong dose' })).rejects.toMatchObject({ code: 'MCP_NOT_LIVE' });
    await expect(prepare('answer_update_question', detail([]), { id: ID, words: 'An answer' })).rejects.toMatchObject({ code: 'MCP_NO_QUESTION' });
    await expect(prepare('close_update_question', detail([]), { id: ID })).rejects.toMatchObject({ code: 'MCP_NO_QUESTION' });
  });
});
