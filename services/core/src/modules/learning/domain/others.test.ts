import { OthersAnswered } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { othersOf, percents, type PickTally } from './others';

const KEYS = ['A', 'B', 'C', 'D'] as const;
const tally = (all: number[], year: number[] = [0, 0, 0, 0]): PickTally[] => KEYS.map((chosen, i) => ({ questionId: 'q', chosen, all: all[i]!, year: year[i]! }));

describe('how others answered (R1-270)', () => {
  it('shares always add up to 100', () => {
    expect(percents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percents([0, 0, 0])).toEqual([0, 0, 0]);
    for (const counts of [[41, 38, 14, 7], [1, 2, 3, 31], [7, 7, 7, 7, 7, 7], [999, 1, 0, 0]]) expect(percents(counts).reduce((n, c) => n + c, 0)).toBe(100);
  });
  it('shows nothing until 30 doctors have answered', () => {
    expect(othersOf(KEYS, tally([20, 9, 0, 0]), null)).toBeNull();
    expect(othersOf(KEYS, tally([20, 10, 0, 0]), null)).toEqual({ group: 'all', year: null, about: 30, shares: [{ key: 'A', percent: 67 }, { key: 'B', percent: 33 }, { key: 'C', percent: 0 }, { key: 'D', percent: 0 }] });
  });
  it('compares a resident with their own year once 30 of it have answered, else with everyone', () => {
    expect(othersOf(KEYS, tally([100, 100, 0, 0], [30, 0, 0, 0]), 2)).toMatchObject({ group: 'year', year: 2, about: 30, shares: [{ percent: 100 }, { percent: 0 }, { percent: 0 }, { percent: 0 }] });
    expect(othersOf(KEYS, tally([100, 100, 0, 0], [29, 0, 0, 0]), 2)).toMatchObject({ group: 'all', year: null, about: 200 });
  });
  it('rounds the count to ten, never under the least a reader is told, and is what the contract sends', () => {
    expect(othersOf(KEYS, tally([200, 12, 0, 0]), null)!.about).toBe(210);
    expect(othersOf(KEYS, tally([34, 0, 0, 0]), null)!.about).toBe(30);
    expect(() => OthersAnswered.parse(othersOf(KEYS, tally([34, 0, 0, 0]), null))).not.toThrow();
  });
});
