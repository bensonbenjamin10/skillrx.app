import { describe, expect, it } from 'vitest';
import { planInk } from '../plan';
import { BLOCKS, EVERY, TABLET_HERE } from '../testInk';
import { hitLinesOf, strokeChange } from './commit';
import { ERASER_RADIUS, sweepHits, type OriginRect } from './hit';
import { erasedWords, PEN_START, penMode } from './mode';
import { eraseChange, shownLines, wire } from './steps';
import { createPenStore } from './store';
import { TOUCH_IDLE, touchStep, type TouchEvent, type TouchMode } from './touch';

let n = 0;
const newId = () => `66666666-6666-4666-8666-${String(++n).padStart(12, '0')}`;
/** The note's blocks as laid out on a tablet, measured from the pen's surface. */
const RECTS: OriginRect[] = [
  { block: 'h-1', x: 0, y: 0, width: 680, height: 40, own: false, space: 'px' },
  { block: 'b-a', x: 0, y: 50, width: 680, height: 120, own: false, space: 'px' },
  { block: 'b-b', x: 0, y: 180, width: 680, height: 120, own: false, space: 'px' },
];
const rects = async () => RECTS;
const kinds = (events: TouchEvent[], m: TouchMode) => {
  let s = TOUCH_IDLE;
  return events.flatMap((e) => {
    const r = touchStep(s, e, m);
    s = r.state;
    return r.effects.map((f) => f.kind);
  });
};
const pt = (x: number) => ({ id: 1, at: { x, y: 60 }, abs: { x, y: 260 } });
const writing = { topic: 'fuo', version: 2, blocks: BLOCKS, here: TABLET_HERE, device: 'tablet' as const, newId };
/** The blocks' ink layers as measured (`InkLayer`): the pen records each block's drawn width, judged against these. */
const SIZES = new Map(RECTS.map((r) => [r.block, { width: r.width, height: r.height }] as const));
const plan = (lines: Parameters<typeof planInk>[0]['lines']) => planInk({ lines, blocks: BLOCKS, every: EVERY, here: TABLET_HERE, sizes: SIZES, stale: false });

/**
 * Narrative (R1-167): a doctor reading on her tablet takes her pen to the note. The tools open by themselves, and a
 * finger that scrolls right where the pen just hovered draws nothing; she rings three words and underlines two lines; one
 * eraser sweep takes all three strokes ("3 strokes erased.", one Undo); Undo brings them back, Redo takes them again;
 * Done puts the pen away and a finger scrolls as before. Each step is a change in the note's store, as part 3 will send
 * it.
 */
describe('a doctor writes on the note with her pen', () => {
  it('enter → draw → erase (one undo step) → undo → redo → Done', async () => {
    const store = createPenStore();
    let mode = PEN_START;

    // 1. Her pen touches the note: it writes, and the tools open by themselves. Her finger still scrolls.
    expect(kinds([{ kind: 'down', touch: pt(100), reported: 'stylus', near: true }, { kind: 'move', touches: [pt(103)] }], mode)).toEqual(['activate', 'pen', 'draw', 'point']);
    mode = penMode(mode, { kind: 'penTouched' });
    expect(mode.open).toBe(true);
    expect(kinds([{ kind: 'down', touch: pt(100), reported: 'touch', near: false }, { kind: 'move', touches: [pt(200)] }, { kind: 'up', ids: [1], left: 0 }], mode)).toEqual(['fail']);
    // She lifts the pen and scrolls with a finger right where it hovered: the tablet says it is a finger, so no ink.
    expect(kinds([{ kind: 'down', touch: pt(100), reported: 'stylus', near: true, tool: 'finger' }, { kind: 'move', touches: [pt(200)] }, { kind: 'up', ids: [1], left: 0 }], mode)).toEqual(['fail']);

    // 2. She rings words in b-a and underlines two lines of b-b: three strokes, three changes, drawn over the words.
    const strokes = [
      [{ x: 100, y: 80 }, { x: 180, y: 70 }, { x: 250, y: 85 }, { x: 180, y: 100 }, { x: 100, y: 80 }],
      [{ x: 40, y: 220 }, { x: 400, y: 222 }],
      [{ x: 40, y: 250 }, { x: 300, y: 251 }],
    ];
    for (const points of strokes) {
      const c = await strokeChange({ tool: 'pen', colour: mode.colour, points }, rects, writing);
      store.make(c!);
    }
    const drawn = store.get().changes.flatMap((c) => c.lines);
    expect(drawn.map((l) => l.block)).toEqual(['b-a', 'b-b', 'b-b']);
    expect(store.get().changes[0]!.body).toMatchObject({ topic: 'fuo', version: 2, step: 1, frame: { width: 680, platform: 'android', device: 'tablet' } });
    let p = plan(shownLines([], store.get())!);
    expect([...p.over.values()].flat()).toHaveLength(3);

    // 3. The eraser: one sweep down through all three is one change, one Undo.
    mode = penMode(mode, { kind: 'tool', tool: 'eraser' });
    const lines = hitLinesOf(p.over, RECTS);
    const hits = new Set([...sweepHits({ x: 150, y: 60 }, { x: 150, y: 140 }, lines, ERASER_RADIUS), ...sweepHits({ x: 150, y: 140 }, { x: 150, y: 260 }, lines, ERASER_RADIUS)]);
    expect(hits.size).toBe(3);
    const erase = eraseChange(newId(), 'fuo', 2, [...hits]);
    store.make(erase);
    expect(erasedWords(hits.size)).toBe('3 strokes erased.');
    expect(shownLines([], store.get())).toEqual([]);

    // 4. Undo brings all three back; the eraser's change is sent again, undone.
    store.undo();
    expect(shownLines([], store.get())).toHaveLength(3);
    expect(wire(store.get().changes[3]!)).toEqual({ topic: 'fuo', step: 2, applied: false });

    // 5. Redo takes them again: the same change as made, at step 3.
    store.redo();
    expect(shownLines([], store.get())).toEqual([]);
    expect(wire(store.get().changes[3]!)).toEqual({ ...erase.body, step: 3 });

    // 6. Done: the tools close, and a finger scrolls (a pen still writes, and opens them again).
    mode = penMode(mode, { kind: 'done' });
    expect(mode.open).toBe(false);
    expect(kinds([{ kind: 'down', touch: pt(100), reported: 'touch', near: false }, { kind: 'move', touches: [pt(200)] }, { kind: 'up', ids: [1], left: 0 }], mode)).toEqual(['fail']);
    p = plan(shownLines([], store.get())!);
    expect(p.over.size).toBe(0);
  });
});
