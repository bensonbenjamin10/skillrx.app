import { describe, expect, it } from 'vitest';
import { beginsAtStart, blockAtLine, blockTop, isDoctorsScroll, laterOf, markLine, READ_LINE, restoreOffset, revealOffset } from './position';

const ids = ['a', 'b', 'c', 'd'];
const heights = new Map([
  ['a', 120],
  ['b', 300],
  ['c', 80],
  ['d', 500],
]);

describe('reading position', () => {
  it('a block’s top is the sum of the heights above it, unknown while one of them is unmeasured', () => {
    expect(blockTop(ids, heights, 'a')).toBe(0);
    expect(blockTop(ids, heights, 'c')).toBe(420);
    expect(blockTop(ids, new Map([['a', 120]]), 'c')).toBeUndefined();
    expect(blockTop(ids, heights, 'zz')).toBeUndefined();
  });

  it('restoring a block puts that same block on the reading line, whatever sits above the column', () => {
    for (const base of [0, 64, 410])
      for (const id of ids) {
        const y = restoreOffset(base, blockTop(ids, heights, id)!);
        expect(blockAtLine(ids, heights, base, y)).toBe(id);
      }
  });

  it('the reading line moves to the next block only once that block’s top passes it', () => {
    expect(blockAtLine(ids, heights, 0, 0)).toBe('a');
    expect(blockAtLine(ids, heights, 0, 120 - READ_LINE - 1)).toBe('a');
    expect(blockAtLine(ids, heights, 0, 120 - READ_LINE)).toBe('b');
    expect(blockAtLine(ids, heights, 0, 99_999)).toBe('d');
  });

  it('the reader’s own restore is not the doctor scrolling, even when the browser clamps it at the end', () => {
    expect(isDoctorsScroll(800, 800, 5000, 900)).toBe(false);
    expect(isDoctorsScroll(4100, 4600, 5000, 900)).toBe(false);
    expect(isDoctorsScroll(830, 800, 5000, 900)).toBe(true);
    expect(isDoctorsScroll(40, 0, 5000, 900)).toBe(true);
  });

  it('opened at a recall card, the doctor’s own place is the later of where they were and the furthest they reached', () => {
    expect(laterOf(ids, 'b', 'd')).toBe('d');
    expect(laterOf(ids, 'c', null)).toBe('c');
    expect(laterOf(ids, null, 'zz')).toBeNull();
    expect(laterOf(ids, null, null)).toBeNull();
  });
});

describe('a lesson step\u2019s result brought into view (device test, 12 Dec)', () => {
  it('scrolls down just enough to show the card\u2019s foot, and not at all when it is in view', () => {
    expect(revealOffset(0, 800, 300, 400)).toBeNull();
    expect(revealOffset(0, 800, 300, 600)).toBe(116);
  });
  it('never scrolls backwards, even for a card taller than the screen', () => {
    // Reading the middle of a 1,200-tall card: the foot comes up; the page never goes back to the card's top (300).
    expect(revealOffset(1000, 400, 300, 1200)).toBe(1116);
    expect(revealOffset(500, 700, 300, 2000)).toBe(1616);
    expect(revealOffset(900, 700, 300, 1200)).toBeNull();
  });
  it('does nothing before the screen\u2019s height is known', () => {
    expect(revealOffset(0, 0, 300, 600)).toBeNull();
  });

  it('a sitting begins at the note’s start on a first read or within its first tenth, not when the doctor comes back part-way', () => {
    const note = Array.from({ length: 30 }, (_, n) => `b${n}`);
    expect(beginsAtStart(note, null)).toBe(true);
    expect(beginsAtStart(note, 'b0')).toBe(true);
    expect(beginsAtStart(note, 'b3')).toBe(true);
    expect(beginsAtStart(note, 'b4')).toBe(false);
    expect(beginsAtStart(note, 'b29')).toBe(false);
    // A short note: only its first block counts as the start.
    expect(beginsAtStart(ids, 'a')).toBe(true);
    expect(beginsAtStart(ids, 'b')).toBe(false);
  });
});

describe('markLine: where one of Rx’s marks is put on screen', () => {
  it('a quarter of the way down the view, within sensible ends; the reading line while the view is unknown', () => {
    expect(markLine(600)).toBe(150);
    expect(markLine(200)).toBe(72);
    expect(markLine(1400)).toBe(200);
    expect(markLine(0)).toBe(READ_LINE);
  });
});
