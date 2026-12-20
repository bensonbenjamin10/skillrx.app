import { describe, expect, it } from 'vitest';
import { anchorAtTop, anchoredY, nearView } from './anchor';
import { endsHold, holdOnShape, isHerScroll, rememberOffset } from './hold';
import { takeSizes } from './ink/sizes';
import { blockAtLine } from './position';

/**
 * Narrative (R1-175): a doctor reading on her tablet on its side, with ink on the paragraph at the top of the screen,
 * turns it upright. The column keeps its 600 measure, so no paragraph re-wraps; the trust line comes into the note's
 * head (the section list that carried it is now a drawer), and the blocks report their layouts one by one.
 */
describe('she turns the tablet', () => {
  const ids = ['h1', 'p1', 'p2', 'p3', 'p4', 'p5'];
  const heights = new Map([
    ['h1', 60],
    ['p1', 400],
    ['p2', 260],
    ['p3', 520],
    ['p4', 300],
    ['p5', 700],
  ]);
  const inkSizes = new Map([...heights].map(([id, h]) => [id, { width: 600, height: h - 24 }] as const));

  it('the words at the top stay at the top, the ink keeps its canvases, and the block she is at is the same', () => {
    // On its side: the head is 110 tall, she has scrolled into p3 (110 + 60 + 400 + 260 = 830; 150 into it).
    const landscapeBase = 110;
    const y = 980;
    const was = blockAtLine(ids, heights, landscapeBase, y);
    // She has read on since the note opened, and no hold is running: the place at the top is taken.
    expect(holdOnShape(true, false, null, 0)).toBe('take');
    const anchor = anchorAtTop(ids, heights, landscapeBase, y, 600)!;
    expect(anchor).toEqual({ id: 'p3', into: 150, height: 520, width: 600 });

    // Upright: the head gains the trust line (44). The first layouts come in before all the blocks have reported.
    const uprightBase = 154;
    const partial = new Map([['h1', 60]]);
    expect(anchoredY(anchor, ids, partial, uprightBase)).toBeUndefined();
    const to = anchoredY(anchor, ids, heights, uprightBase, 600)!;
    expect(to).toBe(y + 44);
    expect(blockAtLine(ids, heights, uprightBase, to)).toBe(was);

    // The reader scrolled to 1000 on an early layout, then to `to`; the event for 1000 arrives late. It is not hers,
    // so the hold runs on (review M1).
    const recent = rememberOffset(rememberOffset([], 1000), to);
    const late = isHerScroll(1000, recent, 4000, 1600);
    expect(endsHold({ applied: true }, 1000, to, late)).toBe(false);

    // Within the hold she answers the question at the top: p3 grows at its foot at the same width, and the stem she was
    // reading stays where it is (review M2).
    expect(anchoredY(anchor, ids, new Map([...heights, ['p3', 820]]), uprightBase, 600)).toBe(to);

    // Then she scrolls: hers, and the hold ends.
    expect(endsHold({ applied: true }, to + 40, to, isHerScroll(to + 40, recent, 4000, 1600))).toBe(true);

    // Every ink layer reports the same size again: nothing is planned or drawn again, so no canvas is made anew.
    const same = takeSizes(inkSizes, new Map(inkSizes), (b) => nearView(ids, heights, uprightBase, to, 1600, b));
    expect(same.sizes).toBe(inkSizes);
  });

  it('a split window gives the column another width: the paragraphs she sees get their ink first, the far ones a frame later', () => {
    const y = 980;
    const view = 300;
    const narrower = new Map([...inkSizes].map(([id, s]) => [id, { width: 520, height: s.height + 80 }] as const));
    const near = (b: string) => nearView(ids, heights, 110, y, view, b);
    const first = takeSizes(inkSizes, narrower, near);
    // On screen 980–1280; a screen either side: 680–1580. The head, p1 and p5 wait a frame.
    expect([...first.rest.keys()]).toEqual(['h1', 'p1', 'p5']);
    expect(first.sizes.get('p3')?.width).toBe(520);
    const then = takeSizes(first.sizes, first.rest);
    expect([...then.sizes.values()].every((s) => s.width === 520)).toBe(true);
  });
});
