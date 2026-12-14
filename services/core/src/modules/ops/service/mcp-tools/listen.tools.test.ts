import { ListenScriptResponse, ListenStatus } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { ApiCallError, type ApiCaller, type ApiRequest } from '../mcp-api';
import { LISTEN_TOOLS, scriptCard, statusCard } from './listen.tools';

const h = (c: string) => c.repeat(64);
/** A note's script as the admin route answers it: two sections, heard at the PG depth. */
const script = ListenScriptResponse.parse({
  slug: 'fever-of-unknown-origin',
  title: 'Fever of unknown origin',
  version: 3,
  rulesVersion: 1,
  recordingVersion: 1,
  lexiconHash: h('c'),
  depth: 'pg',
  served: ['resident', 'pg', 'mbbs'],
  sections: [
    {
      id: 'h-def',
      title: 'What counts as FUO',
      hash: h('a'),
      depths: [null, 'resident', 'pg', 'mbbs'],
      variants: 1,
      chars: 900,
      items: [
        { kind: 'sentence', id: 'h-def:1', block: 'h-def', text: 'Section 1. What counts as FUO.', spoken: 'Section 1. What counts as F U O.' },
        { kind: 'sentence', id: 'b-def:1', block: 'b-def', range: [0, 19], text: 'Ask Rx when unsure.', spoken: 'Ask Rex when unsure.' },
        { kind: 'line', id: 'b-pearl:L1', block: 'b-pearl', spoken: 'Pearl.' },
        { kind: 'check', block: 'b-q', questionId: 'q-dur', keys: { '1': 'A', '2': 'B' } },
      ],
    },
    {
      id: 'h-tests',
      title: 'Tests',
      hash: h('b'),
      depths: [null, 'resident', 'pg'],
      variants: 2,
      chars: 950,
      items: [{ kind: 'media', block: 'b-vid', media: 'video', durationSec: 68, playable: false }],
    },
  ],
  questions: [{ id: 'q-dur', hash: h('d'), keys: { '1': 'A', '2': 'B' }, segments: [{ name: 'stem', spoken: 'How long? Option A, 1 week. Option B, 3 weeks.' }] }],
  phrases: { hash: h('e'), segments: [{ name: 'right', spoken: 'Right.' }] },
  chars: 2100,
  rxSaid: ['b-def:1'],
});

describe('the admin’s read of what Listen will say', () => {
  it('shows every item in order with what the voice says, and the places it says "Rex" for "Rx"', () => {
    const card = scriptCard(script);
    expect(card.view.title).toBe('What Listen says: Fever of unknown origin');
    expect(card.view.subtitle).toBe('v3 · heard as PG · nothing recorded yet');
    expect(card.view.tone).toBe('warn');
    expect(card.view.table!.rows).toEqual([
      ['What counts as FUO', 'h-def:1', 'Note, composed', 'Section 1. What counts as F U O.'],
      ['What counts as FUO', 'b-def:1', 'Note', 'Ask Rex when unsure.'],
      ['What counts as FUO', 'b-pearl:L1', 'Our line', 'Pearl.'],
      ['What counts as FUO', 'b-q', 'Check', 'Asks q-dur (1 = A, 2 = B)'],
      ['Tests', 'b-vid', 'Video', 'Added to Watch later (68 s)'],
    ]);
    const facts = Object.fromEntries(card.view.facts!.map((f) => [f.label, f.value]));
    expect(facts).toMatchObject({
      Sections: '2',
      'Sentences (note · our lines)': '2 · 1',
      'Checks · videos and lessons': '1 · 1',
      'Recordings a voice needs': '3 sections (depth variants included), 1 question, 1 phrases file',
      'Characters to record': '2100',
      'Says “Rex” for “Rx” at': 'b-def:1',
    });
    expect(card.summary).toBe('Listen says 3 sentences in 2 sections of “Fever of unknown origin” (v3) for PG, about 2 minutes; 2100 characters to record in all. It says “Rex” for “Rx” in 1 place.');
    expect(card.data).toEqual(script);
  });

  it('a note heard at no served depth says so, and a note with no "Rx" is not a warning', () => {
    const card = scriptCard({ ...script, depth: null, rxSaid: [] });
    expect(card.view.subtitle).toContain('every block');
    expect(card.view.tone).toBe('neutral');
    expect(card.view.facts!.some((f) => f.label.startsWith('Says'))).toBe(false);
  });

  it('calls the admin route by slug with the segment as a query, and passes on its refusal', async () => {
    const calls: ApiRequest[] = [];
    const api = (status: number, body: unknown): ApiCaller => ({ call: async (req) => (calls.push(req), { status, body }) });
    const tool = LISTEN_TOOLS.find((t) => t.name === 'listen_script')!;
    if (tool.tier !== 'read') throw new Error('listen_script is a read tool');
    await tool.run({ api: api(200, script), doctorId: 'admin' }, { slug: 'fever-of-unknown-origin', segment: 'pg' });
    expect(calls[0]).toEqual({ method: 'GET', path: '/v1/admin/content/topics/fever-of-unknown-origin/listen-script', query: { segment: 'pg' } });
    const refused = tool.run({ api: api(404, { error: { code: 'NOT_FOUND', message: 'This note is not live.' } }), doctorId: 'admin' }, { slug: 'not-live' });
    await expect(refused).rejects.toBeInstanceOf(ApiCallError);
    await expect(refused).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

const note = (slug: string, over: Partial<ListenStatus['notes'][number]> = {}): ListenStatus['notes'][number] => ({
  slug, title: slug, version: 2, script: 'built', scriptError: null, chars: 20_000, queuedFor: 'dev:silence:1', ready: 12, recording: 0, pending: 0, failed: 0, stale: 0, errors: [], ...over,
});
const status = (notes: ListenStatus['notes'], bound = true): ListenStatus =>
  ListenStatus.parse({
    voices: [
      { voice: 'standard', bound, key: bound ? 'dev:silence:1' : null, spentToday: 1200, budget: 1_000_000, pausedUntil: null },
      { voice: 'teacher', bound: false, key: null, spentToday: 0, budget: 0, pausedUntil: null },
    ],
    notes,
  });

describe('the admin’s view of Listen recordings (P2a)', () => {
  it('lists only the notes still waiting or failing, with their error codes; one note lists itself', () => {
    const s = status([note('done-note'), note('half-note', { ready: 4, pending: 7, failed: 1, errors: [{ code: 'VOICE_TEXT_REFUSED', rows: 1 }] }), note('new-note', { script: 'waiting', ready: 0, queuedFor: null, chars: 0 })]);
    const card = statusCard(s);
    expect(card.view.tone).toBe('warn');
    expect(card.view.table!.rows).toEqual([
      ['half-note', 'v2', '4 of 12', '0', '7', '1', 'VOICE_TEXT_REFUSED ×1'],
      ['new-note', 'v2', 'not built yet (within a minute of publish)', '0', '0', '0', '—'],
    ]);
    expect(card.view.facts!.find((f) => f.label === 'Standard voice')!.value).toBe('dev:silence:1 · 1200 of 1000000 characters today');
    expect(card.summary).toBe('Listen recordings for 3 live notes: 1 fully recorded, 1 with failures.');
    expect(statusCard(status([note('done-note')]), 'done-note')).toMatchObject({ summary: 'Listen recordings for “done-note”: everything is recorded.', view: { tone: 'good', table: { rows: [['done-note', 'v2', '12 of 12', '0', '0', '0', '—']] } } });
    expect(statusCard(status([], false)).summary).toContain('no Standard voice is bound');
  });

  it('record_listen proposes one admin call for the note and warns when it records everything again', async () => {
    const calls: ApiRequest[] = [];
    const api: ApiCaller = { call: async (req) => (calls.push(req), { status: 200, body: status([note('half-note', { ready: 4, failed: 2 })]) }) };
    const tool = LISTEN_TOOLS.find((t) => t.name === 'record_listen')!;
    if (tool.tier === 'read') throw new Error('record_listen is a write tool');
    const failed = await tool.prepare({ api, doctorId: 'admin' }, { slug: 'half-note', failedOnly: true });
    expect(calls[0]).toEqual({ method: 'GET', path: '/v1/admin/content/listen/status', query: { topic: 'half-note' } });
    expect([failed.headline, failed.warnings, failed.steps]).toEqual([
      'Try “half-note”’s failed Listen files again',
      [],
      [{ method: 'POST', path: '/v1/admin/content/topics/half-note/listen/record', body: { voice: 'standard', failedOnly: true }, label: 'Try failed files again' }],
    ]);
    const all = await tool.prepare({ api, doctorId: 'admin' }, { slug: 'half-note', failedOnly: false });
    expect(all.warnings).toEqual(['Records the whole note again: paid voice use.']);
    expect(all.impact).toContain('All 6 files are recorded again');
  });
});
