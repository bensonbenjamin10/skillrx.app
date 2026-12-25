import { describe, expect, it } from 'vitest';
import { beginsAtStart, blockAtLine, blockTop, endInView, firstBlockInView, isDoctorsScroll, laterOf, markLine, playerOffset, READ_LINE, restoreOffset, revealOffset, wholeOffset } from './position';

const ids = ['a', 'b', 'c', 'd'];
const heights = new Map([
  ['a', 120],
  ['b', 300],
  ['c', 80],
  ['d', 500],
]);

describe('reading position', () => {
  it('Listen’s door is the first block whose top is in view, not the one cut at the top edge (R1-161 review U2)', () => {
    // b runs 120–420 under a base of 0: scrolled to 200, its top is gone and c (420) is the first top in view.
    expect(firstBlockInView(ids, heights, 0, 200, 600)).toBe('c');
    expect(firstBlockInView(ids, heights, 0, 0, 600)).toBe('a');
    expect(firstBlockInView(ids, heights, 0, 108, 600)).toBe('b');
    // A mnemonic in the margin (no height) is never where it starts: its place on the screen is the block's before it.
    expect(firstBlockInView(ids, new Map(heights).set('b', 0), 0, 108, 600)).not.toBe('b');
    // One long block fills the view (d from 500, view 300 tall at 520): no top in view, the block on the reading line.
    expect(firstBlockInView(ids, heights, 0, 520, 300)).toBe('d');
  });

  it('a block’s top is the sum of the heights above it, unknown while one of them is unmeasured', () => {
    expect(blockTop(ids, heights, 'a')).toBe(0);
    expect(blockTop(ids, heights, 'c')).toBe(420);
    expect(blockTop(ids, new Map([['a', 120]]), 'c')).toBeUndefined();
    expect(blockTop(ids, heights, 'zz')).toBeUndefined();
  });

  it('a block in the margin (no height of its own) starts where the block it stands beside does', () => {
    const aside = new Map(heights).set('b', 0);
    expect(blockTop(ids, aside, 'b')).toBe(0);
    expect(blockTop(ids, aside, 'c')).toBe(120);
    // It is never where she is: the block under it is.
    expect(blockAtLine(ids, aside, 0, 120 - READ_LINE)).toBe('c');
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

describe('wholeOffset: where the page goes when Rx shows a whole thing (board RxBlockTablePhone, rule 9)', () => {
  it('does not move when the ring, number and all, is already in view', () => {
    expect(wholeOffset(1000, 600, 1100, 300, 5)).toBeNull();
    expect(wholeOffset(1000, 600, 1010, 590, 5)).toBeNull();
  });

  it('brings the block’s own top 40 px under the top of the view when any of it is out of view', () => {
    // Below the fold.
    expect(wholeOffset(1000, 600, 1500, 300, 5)).toBe(1465);
    // Above the view, or its number cut off by the bar.
    expect(wholeOffset(1000, 600, 700, 200, 5)).toBe(665);
    expect(wholeOffset(1000, 600, 1004, 200, 5)).toBe(969);
    // A table's ring clears its title line by 12 px: the title, not the ring, sits 40 px under the bar.
    expect(wholeOffset(0, 600, 900, 300, 12)).toBe(872);
  });

  it('the strip came up and made the view shorter: a ring now under the strip is not in view', () => {
    // A phone whose note was 787 tall before the walk: a Trap 434 to 768 px down it is in view by that height only.
    const ring = { top: 3929 + 434, height: 334 };
    expect(wholeOffset(3929, 787, ring.top, ring.height, 5)).toBeNull();
    // Measured at the step (560 with the strip docked), its foot is under the strip: the block comes under the bar.
    expect(wholeOffset(3929, 560, ring.top, ring.height, 5)).toBe(ring.top + 5 - 40);
  });

  it('a block taller than the view shows its top; never above the start of the note', () => {
    expect(wholeOffset(1000, 600, 1100, 900, 5)).toBe(1065);
    expect(wholeOffset(300, 600, 20, 900, 5)).toBe(0);
  });

  it('the view not measured yet: it goes to the block', () => {
    expect(wholeOffset(0, 0, 500, 100, 5)).toBe(465);
  });
});

describe('a play link brings its video into view (R1-159, review U1)', () => {
  it('does not move when the player is already wholly in view, so the link and its chip stay seen', () => {
    expect(playerOffset(0, 844, 233, 197)).toBeNull();
  });
  it('otherwise keeps about two lines of the note above the player', () => {
    expect(playerOffset(0, 844, 900, 197)).toBe(828);
    expect(playerOffset(1000, 844, 900, 197)).toBe(828);
    expect(playerOffset(0, 0, 40, 197)).toBe(0);
  });
});

describe('the end of the note in view (R1-266)', () => {
  // The column starts at 100: a 120, b 300, c 80, then d.
  const all = new Map([...heights, ['d', 200]]);
  it('is reached once the last block’s foot and a little of the end show', () => {
    const foot = 100 + 120 + 300 + 80 + 200;
    expect(endInView(ids, all, 100, foot + 40 - 600, 600)).toBe(true);
    expect(endInView(ids, all, 100, foot + 39 - 600, 600)).toBe(false);
  });
  it('is not reached before the note is laid out, or cut before its last block', () => {
    expect(endInView(ids, new Map([['a', 120]]), 100, 9999, 600)).toBe(false);
    expect(endInView(ids, all, 100, 9999, 0)).toBe(false);
    expect(endInView([], all, 100, 9999, 600)).toBe(false);
  });

  it('a note that ends on a mnemonic in the margin ends at the foot of the block beside it', () => {
    const last = ids[ids.length - 1]!;
    const aside = new Map(all).set(last, 0);
    const end = 100 + ids.reduce((y, id) => y + aside.get(id)!, 0) + 40;
    expect(endInView(ids, aside, 100, end - 600, 600)).toBe(true);
    expect(endInView(ids, aside, 100, end - 601, 600)).toBe(false);
  });
});
