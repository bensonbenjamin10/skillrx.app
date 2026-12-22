import { describe, expect, it } from 'vitest';
import { anchorAtTop, anchoredY, anchorOfBlock, nearView } from './anchor';

const ids = ['a', 'b', 'c', 'd'];
const heights = new Map([
  ['a', 120],
  ['b', 300],
  ['c', 80],
  ['d', 500],
]);

describe('her place held through a window change (R1-175)', () => {
  it('takes the block the view’s top cuts and how far into it the top is', () => {
    // Column from 100: a 100–220, b 220–520, c 520–600, d 600–1100.
    expect(anchorAtTop(ids, heights, 100, 300)).toEqual({ id: 'b', into: 80, height: 300, width: null });
    expect(anchorAtTop(ids, heights, 100, 220)).toEqual({ id: 'b', into: 0, height: 300, width: null });
    expect(anchorAtTop(ids, heights, 100, 1099)).toEqual({ id: 'd', into: 499, height: 500, width: null });
  });

  it('takes none while the note’s head is at the top of the view, or a block above is unmeasured', () => {
    expect(anchorAtTop(ids, heights, 100, 0)).toBeNull();
    expect(anchorAtTop(ids, heights, 100, 60)).toBeNull();
    expect(anchorAtTop(ids, new Map([['a', 120]]), 100, 300)).toBeNull();
    expect(anchorAtTop(ids, heights, 100, 5000)).toBeNull();
  });

  it('a mnemonic at the top of the view that goes to the margin: what followed it stays where it stood', () => {
    const a = anchorAtTop(ids, heights, 100, 300)!;
    // c started at 520, 220 under the view's top; with b gone from the text it starts at 220.
    expect(anchoredY(a, ids, new Map(heights).set('b', 0), 100)).toBe(0);
    expect(anchoredY(anchorAtTop(ids, heights, 100, 450)!, ids, new Map(heights).set('b', 0), 100)).toBe(150);
  });

  it('Ask Rx opened from a mnemonic in the margin and closed: the page is where it was', () => {
    const margin = new Map(heights).set('b', 0);
    // Beside a, 50 under the view's top; into the text as the panel opens, and back out.
    const open = anchoredY(anchorOfBlock(ids, margin, 100, 50, 'b')!, ids, heights, 100)!;
    expect(anchoredY({ ...anchorOfBlock(ids, heights, 100, open, 'b')!, itself: true }, ids, margin, 100)).toBe(50);
  });

  it('the tablet turned: the head above the column grew (the trust line came into the note), the same words stay at the top', () => {
    const a = anchorAtTop(ids, heights, 100, 300)!;
    // The trust line adds 44 above the column; no block re-wraps (one measure both ways).
    expect(anchoredY(a, ids, heights, 144)).toBe(344);
    // And back.
    expect(anchoredY(anchorAtTop(ids, heights, 144, 344)!, ids, heights, 100)).toBe(300);
  });

  it('blocks above re-wrapped to other heights: the anchor block’s new top carries the place', () => {
    const a = anchorAtTop(ids, heights, 0, 460)!;
    expect(a).toEqual({ id: 'c', into: 40, height: 80, width: null });
    const rewrapped = new Map([...heights, ['a', 200], ['b', 400]]);
    expect(anchoredY(a, ids, rewrapped, 0)).toBe(640);
  });

  it('the anchor block itself re-wrapped by a narrower column: the same share of it stays above the view’s top, never past its foot', () => {
    const a = anchorAtTop(ids, heights, 0, 270, 600)!;
    expect(a).toEqual({ id: 'b', into: 150, height: 300, width: 600 });
    expect(anchoredY(a, ids, new Map([...heights, ['b', 600]]), 0, 320)).toBe(120 + 300);
    expect(anchoredY({ id: 'b', into: 299, height: 300, width: 320 }, ids, new Map([...heights, ['b', 100]]), 0, 600)).toBe(120 + 99);
  });

  it('the anchor block grew at its foot at the same width (an answer revealed under the stem, M2): the distance stands', () => {
    const a = anchorAtTop(ids, heights, 0, 270, 600)!;
    expect(anchoredY(a, ids, new Map([...heights, ['b', 600]]), 0, 600)).toBe(270);
    // A width not known on either side counts as unchanged.
    expect(anchoredY({ ...a, width: null }, ids, new Map([...heights, ['b', 600]]), 0, 600)).toBe(270);
    expect(anchoredY(a, ids, new Map([...heights, ['b', 600]]), 0)).toBe(270);
  });

  it('waits while the anchor block or one above it is not measured again', () => {
    expect(anchoredY({ id: 'c', into: 10, height: 80, width: null }, ids, new Map([['a', 120]]), 0)).toBeUndefined();
  });

  it('a block held below the view’s top (a panel opening, M4) keeps its distance from it, whatever its height', () => {
    const a = anchorOfBlock(ids, heights, 0, 300, 'c', 600)!;
    expect(a).toEqual({ id: 'c', into: -120, height: 80, width: 600 });
    expect(anchoredY(a, ids, new Map([...heights, ['b', 360], ['c', 160]]), 0, 420)).toBe(480 + -120);
    expect(anchorOfBlock(ids, new Map(), 0, 300, 'c')).toBeNull();
  });

  it('never scrolls above the top', () => {
    expect(anchoredY({ id: 'a', into: -400, height: 120, width: null }, ids, heights, 0)).toBe(0);
  });

  it('draws the blocks on screen and a screen either side first; unknown counts as near', () => {
    // View 400 tall at 1000 on a long column: near is 600–1800.
    const long = ['a', 'b', 'c', 'd', 'e', 'f'];
    const h = new Map(long.map((id) => [id, 400] as const));
    expect(long.filter((id) => nearView(long, h, 0, 1000, 400, id))).toEqual(['b', 'c', 'd', 'e']);
    expect(long.filter((id) => nearView(long, h, 0, 1000, 150, id, 0))).toEqual(['c']);
    expect(nearView(long, h, 0, 1000, 0, 'a')).toBe(true);
    expect(nearView(long, new Map(), 0, 1000, 400, 'f')).toBe(true);
  });
});
