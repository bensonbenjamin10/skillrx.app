import { describe, expect, it } from 'vitest';
import { probeHits } from './search-probe';

const kw = (key: string, strong: boolean, part = '') => ({ key, strong, part });
const mn = (key: string, distance: number, part = '') => ({ key, distance, part });

describe('probeHits: one row per block, as a doctor’s search has it', () => {
  it('keeps a block’s nearest row and its strongest word match, whatever order the rows come in', () => {
    const hits = probeHits([kw('table', true, 'r1'), kw('table', false, 'r2')], [mn('table', 0, 'r1'), mn('table', 0.796, 'r2'), mn('far', 0.9)], 0.75, 12);
    expect(hits).toEqual([
      { key: 'table', row: mn('table', 0, 'r1'), distance: 0, keyword: 'strong', shown: true },
      { key: 'far', row: mn('far', 0.9), distance: 0.9, keyword: null, shown: false },
    ]);
    expect(probeHits([kw('t', false), kw('t', true)], [mn('t', 0.9), mn('t', 0.2)], 0.75, 12)[0]).toMatchObject({ distance: 0.2, keyword: 'strong' });
  });

  it('shows a far block when its words matched, and a near one without words; the floor itself is inside', () => {
    const hits = probeHits([kw('weak', false)], [mn('weak', 0.8), mn('edge', 0.75), mn('out', 0.7501)], 0.75, 12);
    expect(hits.map((h) => [h.key, h.keyword, h.shown])).toEqual([['edge', null, true], ['out', null, false], ['weak', 'weak', true]]);
  });

  it('lists the nearest blocks, then blocks only words found: strong first, each list capped', () => {
    const meaning = Array.from({ length: 5 }, (_, i) => mn(`m${i}`, 0.1 * (i + 1)));
    const hits = probeHits([kw('w1', false), kw('m4', false), kw('w2', true), kw('w3', true)], meaning, 0.75, 2);
    expect(hits.map((h) => h.key)).toEqual(['m0', 'm1', 'w2', 'w3']);
    // m4 was read by meaning but is not among the nearest two: listed by its words, its distance still told.
    expect(probeHits([kw('m4', true)], meaning, 0.75, 2)[2]).toMatchObject({ key: 'm4', distance: 0.5, keyword: 'strong', shown: true });
  });
});
