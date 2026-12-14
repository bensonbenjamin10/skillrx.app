import { ListenScriptResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { ApiCallError, type ApiCaller, type ApiRequest } from '../mcp-api';
import { LISTEN_TOOLS, scriptCard } from './listen.tools';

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
