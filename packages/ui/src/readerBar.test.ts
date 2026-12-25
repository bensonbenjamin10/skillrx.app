import { describe, expect, it } from 'vitest';
import { barAfter, BAR_SHOWN, readerBarHeight, type BarState } from './readerBar';

const at = (y: number, o: Partial<{ max: number; own: boolean }> = {}) => ({ y, max: 5000, own: false, height: 48, ...o });
const run = (from: BarState, ...ys: number[]) => ys.reduce((s, y) => barAfter(s, at(y)), from);

describe('the reader’s bar', () => {
  it('goes after 12 points down and is always there near the top', () => {
    expect(run(BAR_SHOWN, 10, 40).hidden).toBe(false);
    expect(run(BAR_SHOWN, 300).hidden).toBe(true);
    expect(run({ hidden: false, turn: 300 }, 306, 311).hidden).toBe(false);
    expect(run({ hidden: false, turn: 300 }, 306, 312).hidden).toBe(true);
    expect(run({ hidden: true, turn: 300 }, 30).hidden).toBe(false);
  });

  it('comes back after 12 points up from where she turned, not from where it went', () => {
    const down = run(BAR_SHOWN, 300, 900);
    expect(run(down, 889).hidden).toBe(true);
    expect(run(down, 895, 888).hidden).toBe(false);
    // Turning back down part way starts the count again.
    expect(run(down, 892, 910, 900).hidden).toBe(true);
  });

  it('stays as it is when the reader itself moves the note', () => {
    expect(barAfter(BAR_SHOWN, at(2000, { own: true }))).toEqual({ hidden: false, turn: 2000 });
    expect(barAfter({ hidden: true, turn: 2000 }, at(900, { own: true }))).toEqual({ hidden: true, turn: 900 });
  });

  it('does not take the bounce at the foot for a scroll up', () => {
    const foot = barAfter({ hidden: true, turn: 900 }, at(1060, { max: 1000 }));
    expect(barAfter(foot, at(1000, { max: 1000 })).hidden).toBe(true);
  });

  it('is taller for larger text', () => {
    expect([readerBarHeight(true), readerBarHeight(false)]).toEqual([48, 56]);
    expect(readerBarHeight(true, 2)).toBe(80);
    expect(readerBarHeight(false, 3)).toBe(75);
  });
});
