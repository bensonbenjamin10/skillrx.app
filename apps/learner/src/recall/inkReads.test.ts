import { describe, expect, it } from 'vitest';
import { decodeInk } from '../reader/ink/engine';
import { stroke, TABLET } from '../reader/ink/testInk';
import { inkAtReveal, inkNow, inkReads } from './inkReads';
import type { CardSource } from './source';

const { lines } = decodeInk([stroke({ block: 'b-a' })], [TABLET]);
const ready = (block: string): CardSource => ({ state: 'ready', view: { block, label: 'Pearl · Duke criteria', section: 'Duke criteria', kind: 'Pearl', page: null, text: [] } });

describe('a recall card’s ink is read once per topic and decided at the reveal (review M3)', () => {
  it('two cards of one topic ask for its ink once; another topic asks again', async () => {
    const asked: string[] = [];
    const reads = inkReads(async (slug) => (asked.push(slug), lines));
    await reads.read('endocarditis');
    await reads.read('endocarditis');
    await reads.read('fuo');
    expect(asked).toEqual(['endocarditis', 'fuo']);
  });

  it('a read that failed is asked again for the next card of that topic', async () => {
    let n = 0;
    const reads = inkReads(async () => (n++ ? lines : null));
    expect(await reads.read('fuo')).toBeNull();
    expect(await reads.read('fuo')).toBe(lines);
    await reads.read('fuo');
    expect(n).toBe(2);
  });

  it('is known once both the ink and the source block are read', () => {
    expect(inkNow(null, ready('b-a')).known).toBe(false);
    expect(inkNow(lines, { state: 'loading' }).known).toBe(false);
    expect(inkNow(lines, { state: 'none' })).toEqual({ known: true, shown: null });
    expect(inkNow(lines, ready('b-b'))).toEqual({ known: true, shown: null });
    expect(inkNow(lines, ready('b-a')).shown).toMatchObject({ section: 'Duke criteria' });
  });

  it('known at the reveal, it shows with the answer and stays for that turn', () => {
    const now = inkNow(lines, ready('b-a'));
    expect(inkAtReveal(null, 'c1:0', false, now)).toBeNull();
    const kept = inkAtReveal(null, 'c1:0', true, now);
    expect(kept?.shown).toMatchObject({ section: 'Duke criteria' });
    expect(inkAtReveal(kept, 'c1:0', true, inkNow(null, { state: 'loading' }))).toBe(kept);
  });

  it('not known at the reveal, nothing shows, and ink that lands later never pops in under the answer', () => {
    const kept = inkAtReveal(null, 'c1:0', true, inkNow(null, ready('b-a')));
    expect(kept).toEqual({ key: 'c1:0', shown: null });
    expect(inkAtReveal(kept, 'c1:0', true, inkNow(lines, ready('b-a')))?.shown).toBeNull();
    // The next card decides afresh.
    expect(inkAtReveal(kept, 'c2:1', true, inkNow(lines, ready('b-a')))?.shown).not.toBeNull();
  });
});
