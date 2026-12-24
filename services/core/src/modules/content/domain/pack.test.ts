import { describe, expect, it } from 'vitest';
import type { TopicState, VersionRecord } from './model';
import { packState, sameButConcepts } from './pack';

const state = (versions: Array<{ id: string; status: VersionRecord['status']; hash: string }>, live: string | null): TopicState =>
  ({ topic: { liveVersionId: live }, versions: versions.map((v) => ({ id: v.id, status: v.status, contentHash: v.hash })) }) as unknown as TopicState;

describe('where a pack note stands', () => {
  it('names each state', () => {
    expect(packState(null, 'a')).toBe('new');
    const s = state([{ id: '2', status: 'published', hash: 'live' }, { id: '1', status: 'published', hash: 'old' }], '2');
    expect([packState(s, 'live'), packState(s, 'old'), packState(s, 'next')]).toEqual(['live', 'earlier', 'changed']);
  });
  it('an open draft is never something to load over', () => {
    const s = state([{ id: '2', status: 'draft', hash: 'draft' }, { id: '1', status: 'published', hash: 'live' }], '1');
    expect([packState(s, 'draft'), packState(s, 'other'), packState(s, 'live')]).toEqual(['waiting', 'draft_open', 'live']);
  });
  it('text that was withdrawn or discarded is not offered again', () => {
    expect(packState(state([{ id: '1', status: 'published', hash: 'a' }], null), 'a')).toBe('earlier');
    expect(packState(state([{ id: '1', status: 'discarded', hash: 'a' }], null), 'a')).toBe('earlier');
  });
});

describe('only concepts differ', () => {
  const live = { blocks: [{ id: 'b', text: [{ text: 'Give atropine early.' }], rows: [{ id: 'r', cells: ['atropine', [{ text: 'dose', bold: true }]] }] }], questions: [{ id: 'q', stem: 'x' }] };
  const linked = {
    concepts: [{ slug: 'atropine' }],
    blocks: [{ id: 'b', text: [{ text: 'Give ' }, { text: 'atropine', concept: 'atropine' }, { text: ' early.' }], rows: [{ id: 'r', cells: [[{ text: 'atropine', concept: 'atropine' }], [{ text: 'dose', bold: true }]] }] }],
    questions: [{ id: 'q', stem: 'x', concepts: ['atropine'] }],
  };
  it('reads a split run and a linked cell as the same words', () => {
    expect(sameButConcepts(linked, live)).toBe(true);
  });
  it('sees a changed word, a changed mark and a moved id', () => {
    const with_ = (f: (d: typeof linked) => void) => {
      const d = structuredClone(linked);
      f(d);
      return d;
    };
    expect(sameButConcepts(with_((d) => (d.blocks[0]!.text[2]!.text = ' late.')), live)).toBe(false);
    expect(sameButConcepts(with_((d) => ((d.blocks[0]!.text[1] as { bold?: boolean }).bold = true)), live)).toBe(false);
    expect(sameButConcepts(with_((d) => (d.blocks[0]!.id = 'c')), live)).toBe(false);
  });
});
