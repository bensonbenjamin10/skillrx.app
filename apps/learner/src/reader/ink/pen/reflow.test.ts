import { describe, expect, it } from 'vitest';
import { decodeInk } from '../engine';
import { planInk, type InkSize } from '../plan';
import { BLOCKS, EVERY, TABLET, TABLET_HERE, stroke } from '../testInk';
import { strokeChange } from './commit';
import type { OriginRect } from './hit';
import { shownLines } from './steps';
import { createPenStore } from './store';

let n = 0;
const newId = () => `77777777-7777-4777-8777-${String(++n).padStart(12, '0')}`;
const rectAt = (width: number): OriginRect[] => [{ block: 'b-a', x: 0, y: 50, width, height: 120, own: false, space: 'px' }];
const at = (width: number) => ({ ...TABLET_HERE, columnWidth: width });
const sized = (width: number): ReadonlyMap<string, InkSize> => new Map([['b-a', { width, height: 120 }]]);
const drawn = { tool: 'pen' as const, colour: 'blue' as const, points: [{ x: 100, y: 80 }, { x: 300, y: 90 }] };

/** One blue stroke written on b-a while the reader's frame says `writerColumn` and the block is laid out `laidOut` wide. */
async function write(writerColumn: number, laidOut: number) {
  const store = createPenStore();
  const c = await strokeChange(drawn, async () => rectAt(laidOut), { topic: 'cap', version: 2, blocks: BLOCKS, here: at(writerColumn), device: 'tablet', newId });
  store.make(c!);
  return { change: c!, lines: shownLines(null, store.get())! };
}
const planAt = (lines: Parameters<typeof planInk>[0]['lines'], column: number, sizes: ReadonlyMap<string, InkSize>) =>
  planInk({ lines, blocks: BLOCKS, every: EVERY, here: at(column), sizes, stale: false });

/**
 * The R1-167 device check (Galaxy Tab S9 Ultra, staging, 52 changes on community-acquired-pneumonia): frames read 680
 * for the first strokes and 600 for the rest, and a blue stroke she had just written showed in "Your ink · Written on
 * your tablet" under its section instead of over its words.
 */
describe('ink she has just written stays over its words when the column moves 680 → 600', () => {
  it('the frame records the block’s drawn width, measured from the view the stroke was drawn over', async () => {
    const { change } = await write(600, 600);
    expect(change.body.frame).toMatchObject({ width: 600, blockWidths: { 'b-a': 600 } });
  });

  it('a stroke stamped with a column one render behind the layout (680 while the block is laid out 600) is over its words', async () => {
    const { lines } = await write(680, 600);
    const p = planAt(lines, 600, sized(600));
    expect([...p.over.keys()]).toEqual(['b-a']);
    expect(p.cards.size).toBe(0);
  });

  it('a block whose own drawn width did not change keeps her ink over it, whatever the column says now', async () => {
    const { lines } = await write(600, 600);
    expect(planAt(lines, 680, sized(600)).over.get('b-a')).toHaveLength(1);
  });

  it('a block that really reflowed (drawn 680, now 600) puts it in its section’s card: never over the wrong words', async () => {
    const { lines } = await write(680, 680);
    const p = planAt(lines, 600, sized(600));
    expect(p.over.size).toBe(0);
    expect([...p.cards.values()].flat()).toHaveLength(1);
  });

  it('waits for the block to be measured: no card that then vanishes (M1)', async () => {
    const { lines } = await write(600, 600);
    const p = planAt(lines, 600, new Map());
    expect(p.over.size + p.cards.size).toBe(0);
    expect(p.inked.has('b-a')).toBe(true);
  });

  it('ink saved before the fix (no drawn width) is still judged on the column: over at 680, a card at 600', () => {
    const old = decodeInk([stroke({ block: 'b-a' })], [TABLET]).lines;
    expect(planAt(old, 680, sized(680)).over.size).toBe(1);
    expect(planAt(old, 600, sized(600)).cards.size).toBe(1);
  });
});
