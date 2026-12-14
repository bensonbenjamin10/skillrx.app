import { describe, expect, it } from 'vitest';
import { datesOfRanges, keepsText, withTurn } from './say';

describe('Plan with Rx, said', () => {
  it('reads ranges into days, once each and in order', () => {
    expect(datesOfRanges([{ from: '2026-12-30', to: '2027-01-01' }, { from: '2026-12-15', to: '2026-12-15' }, { from: '2026-12-31', to: '2026-12-31' }])).toEqual(['2026-12-15', '2026-12-30', '2026-12-31', '2027-01-01']);
  });
  it('keeps her last three lines, oldest first', () => {
    expect(withTurn(['a', 'b', 'c'], 'd')).toEqual(['b', 'c', 'd']);
  });
  it('keeps what she typed only when nothing moved her on', () => {
    expect(keepsText({ kind: 'unavailable', line: 'x' })).toBe(true);
    expect(keepsText({ kind: 'goal', field: 'exam', line: 'x', month: null, year: null })).toBe(false);
  });
});
