import { describe, expect, it } from 'vitest';
import { probeHits } from './search-probe';

const kw = (key: string, words: 'strong' | 'weak' | 'some', part = '', unread = false) => ({ key, strong: words === 'strong', whole: words !== 'some', part, unread });
const mn = (key: string, distance: number, part = '') => ({ key, distance, part });

describe('probeHits: one row per block, as a doctor’s search has it', () => {
  it('keeps a block’s nearest row and its best word match, whatever order the rows come in', () => {
    const hits = probeHits([kw('table', 'strong', 'r1'), kw('table', 'some', 'r2')], [mn('table', 0, 'r1'), mn('table', 0.796, 'r2'), mn('far', 0.9)], 0.38, 12);
    expect(hits).toEqual([
      { key: 'table', row: mn('table', 0, 'r1'), distance: 0, keyword: 'strong', shown: true },
      { key: 'far', row: mn('far', 0.9), distance: 0.9, keyword: null, shown: false },
    ]);
    expect(probeHits([kw('t', 'some'), kw('t', 'weak'), kw('t', 'strong')], [mn('t', 0.9), mn('t', 0.2)], 0.38, 12)[0]).toMatchObject({ distance: 0.2, keyword: 'strong' });
  });

  it('passes every-word matches and blocks within the floor; some words alone pass only without the meaning leg', () => {
    const keyword = [kw('some-far', 'some'), kw('some-near', 'some'), kw('prefix-far', 'weak'), kw('some-unread', 'some')];
    const meaning = [mn('some-far', 0.5), mn('some-near', 0.3), mn('prefix-far', 0.6), mn('edge', 0.38), mn('out', 0.3801)];
    const pass = (hits: ReturnType<typeof probeHits>) => Object.fromEntries(hits.map((h) => [h.key, h.shown]));
    expect(pass(probeHits(keyword, meaning, 0.38, 12))).toEqual({ 'some-near': true, edge: true, out: false, 'some-far': false, 'prefix-far': true, 'some-unread': false });
    // A passage with no vector yet cannot be near in meaning: its words alone still count.
    expect(pass(probeHits([kw('new', 'some', '', true), kw('old', 'some')], meaning, 0.38, 12))).toMatchObject({ new: true, old: false });
    // The meaning leg did not run (null): keywords are all there is.
    expect(pass(probeHits(keyword, null, 0.38, 12))).toEqual({ 'some-far': true, 'some-near': true, 'prefix-far': true, 'some-unread': true });
  });

  it('lists the nearest blocks, then blocks only words found: best match first, each list capped', () => {
    const meaning = Array.from({ length: 5 }, (_, i) => mn(`m${i}`, 0.1 * (i + 1)));
    const hits = probeHits([kw('w1', 'some'), kw('m4', 'some'), kw('w2', 'strong'), kw('w3', 'weak')], meaning, 0.38, 2);
    expect(hits.map((h) => h.key)).toEqual(['m0', 'm1', 'w2', 'w3']);
    // m4 was read by meaning but is not among the nearest two: listed by its words, its distance still told.
    expect(probeHits([kw('m4', 'strong')], meaning, 0.38, 2)[2]).toMatchObject({ key: 'm4', distance: 0.5, keyword: 'strong', shown: true });
  });
});
