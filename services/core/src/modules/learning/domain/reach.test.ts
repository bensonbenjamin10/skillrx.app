import { describe, expect, it } from 'vitest';
import { advance, reachIn } from './reach';

const T0 = new Date('2026-12-11T10:00:00Z');
const at = (s: number) => new Date(T0.getTime() + s * 1000);

describe('reach', () => {
  it('never moves back', () => {
    expect(advance({ index: 5, at: T0 }, 2, at(30), true)).toEqual({ index: 5, at: T0 });
  });

  it('follows the save for a doctor who is not metered', () => {
    expect(advance({ index: 0, at: T0 }, 40, at(1), false)).toEqual({ index: 40, at: at(1) });
  });

  it('a metered jump moves reach one block per 10 s, banking at most a minute', () => {
    expect(advance({ index: 0, at: T0 }, 40, at(25), true)).toEqual({ index: 2, at: at(20) });
    expect(advance({ index: 0, at: T0 }, 40, at(600), true).index).toBe(6);
    // A fresh topic starts with a full bank.
    expect(advance({ index: -1, at: null }, 40, T0, true).index).toBe(5);
  });

  it('rapid saves cannot outrun the clock', () => {
    let r = { index: 0, at: T0 as Date | null };
    for (let s = 1; s <= 120; s++) r = advance(r, 100, at(s), true);
    expect(r.index).toBe(12);
  });

  it('reads the stored reach in the live note, falling back to the saved block', () => {
    expect(reachIn(['a', 'b', 'c'], 'c', 'a', null).index).toBe(2);
    // A save far ahead is the place, not the reach.
    expect(reachIn(['a', 'b', 'c'], 'a', 'c', null).index).toBe(0);
    expect(reachIn(['a', 'b', 'c'], 'gone', 'b', null).index).toBe(1);
    expect(reachIn(['a', 'b', 'c'], null, null, null).index).toBe(-1);
  });
});
