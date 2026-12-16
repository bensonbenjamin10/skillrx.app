import type { Highlight } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { planInk } from '../plan';
import { BLOCKS, EVERY, TABLET_HERE } from '../testInk';
import { hitLinesOf, strokeChange } from '../pen/commit';
import type { OriginRect } from '../pen/hit';
import { PEN_START, penHint, penMode } from '../pen/mode';
import { shownLines, wire } from '../pen/steps';
import { createPenStore } from '../pen/store';
import { askOf, cardOf, deleteChange, deletedWords, pillFor } from './caught';
import { caughtStrokes } from './loop';
import { caughtMarks, caughtWords, type PlacedText } from './words';

let n = 0;
const newId = () => `77777777-7777-4777-8777-${String(++n).padStart(12, '0')}`;
const RECTS: OriginRect[] = [
  { block: 'h-1', x: 0, y: 0, width: 680, height: 40, own: false, space: 'px' },
  { block: 'b-a', x: 0, y: 50, width: 680, height: 120, own: false, space: 'px' },
  { block: 'b-b', x: 0, y: 180, width: 680, height: 120, own: false, space: 'px' },
];
const writing = { topic: 'fuo', version: 2, blocks: BLOCKS, here: TABLET_HERE, device: 'tablet' as const, newId };
/** The blocks' ink layers as measured (`InkLayer`): the pen records each block's drawn width, judged against these. */
const SIZES = new Map(RECTS.map((r) => [r.block, { width: r.width, height: r.height }] as const));
const plan = (lines: Parameters<typeof planInk>[0]['lines']) => planInk({ lines, blocks: BLOCKS, every: EVERY, here: TABLET_HERE, sizes: SIZES, stale: false });
const box = (x0: number, y0: number, x1: number, y1: number) => [{ x: x0, y: y0 }, { x: (x0 + x1) / 2, y: y0 - 4 }, { x: x1, y: y0 }, { x: x1 + 3, y: y1 }, { x: x0, y: y1 + 2 }];

// b-b's text, laid out from y 180 at 10 px a character: one line.
const TEXT = 'In classic FUO the rule is diagnose first, treat second.';
const PLACED: PlacedText = { anchor: { block: 'b-b' }, text: TEXT, x: 0, y: 180, lines: [{ text: TEXT, x: 0, y: 0, width: TEXT.length * 10, height: 28 }] };
const at = TEXT.indexOf('diagnose');
const MARK: Highlight = { id: '88888888-8888-4888-8888-000000000001', anchor: { block: 'b-b', range: [at, at + 'diagnose first'.length] }, origin: 'doctor', askId: null, label: null, style: 'highlight', colour: 'yellow', version: 2, fits: true, at: '2026-12-15T10:00:00.000Z' };

/**
 * Narrative (R1-169): a doctor on her tablet has written three strokes on b-a. She takes the lasso, rings them: Delete
 * alone. Delete is one change (one Undo): "3 strokes deleted."; Undo brings them back. Then she loops a highlight of
 * hers (made with the selection pill's Highlight) and a stroke beside it on b-b: Ask Rx asks about the highlighted
 * words' place; Make a card would send that place (left out of the pill until a route makes the card); Delete takes
 * both. A loop round printed words alone selects them. A pen ring or underline is free ink today, not a word mark
 * (review M4): looped, it offers Delete alone. The marks held off and brought back by Undo: `control.test.ts`.
 */
describe('a doctor acts on what she circled', () => {
  it('lasso 3 strokes → Delete → Undo → lasso a mark → Ask Rx / Make a card context', async () => {
    const store = createPenStore();
    let mode = penMode(PEN_START, { kind: 'penTouched' });
    for (const points of [
      [{ x: 100, y: 80 }, { x: 200, y: 82 }],
      [{ x: 100, y: 110 }, { x: 260, y: 112 }],
      [{ x: 120, y: 140 }, { x: 220, y: 141 }],
    ]) store.make((await strokeChange({ tool: 'pen', colour: 'red', points }, async () => RECTS, writing))!);

    // 1. The lasso: the phone's bar says how it works.
    mode = penMode(mode, { kind: 'tool', tool: 'lasso' });
    expect(penHint(mode)).toBe('Circle ink or marks to act on');
    const lines = hitLinesOf(plan(shownLines([], store.get())!).over, RECTS);

    // 2. A loop round all three: ink alone, so Delete alone.
    const loop = box(80, 60, 300, 160);
    let caught = { strokes: caughtStrokes(loop, lines), marks: caughtMarks(loop, [PLACED], [MARK]), words: null };
    expect(caught.strokes).toHaveLength(3);
    expect(caught.marks).toEqual([]);
    expect(pillFor(caught)).toEqual({ kind: 'actions', actions: ['delete'] });

    // 3. Delete: one change erases the three, and says so; one Undo brings all three back, sent as the same change undone.
    const del = deleteChange(newId(), 'fuo', 2, caught)!;
    store.make(del);
    expect(deletedWords(caught)).toBe('3 strokes deleted.');
    expect(shownLines([], store.get())).toEqual([]);
    store.undo();
    expect(shownLines([], store.get())).toHaveLength(3);
    expect(wire(store.get().changes[3]!)).toEqual({ topic: 'fuo', step: 2, applied: false });

    // 4. She writes beside her highlight on b-b, and loops the highlight and the stroke together.
    store.make((await strokeChange({ tool: 'pen', colour: 'blue', points: [{ x: 290, y: 200 }, { x: 400, y: 202 }] }, async () => RECTS, writing))!);
    const lines2 = hitLinesOf(plan(shownLines([], store.get())!).over, RECTS);
    const loop2 = box(260, 178, 440, 214);
    caught = { strokes: caughtStrokes(loop2, lines2), marks: caughtMarks(loop2, [PLACED], [MARK]), words: null };
    expect(caught.strokes).toHaveLength(1);
    expect(caught.marks.map((m) => [m.highlight.id, m.quote])).toEqual([[MARK.id, 'diagnose first']]);
    expect(pillFor(caught)).toEqual({ kind: 'actions', actions: ['ask', 'delete'] });
    expect(pillFor(caught, { card: true, text: false })).toEqual({ kind: 'actions', actions: ['ask', 'card', 'delete'] });

    // 5. Ask Rx: the highlighted words' place, as the selection pill's Ask Rx sends it (the words are only shown back).
    expect(askOf(caught)).toEqual({ anchor: MARK.anchor, quote: 'diagnose first' });
    // 6. Make a card (once a route takes it): the note, the version on screen, and the marked place with its words.
    expect(cardOf('fuo', 2, caught)).toEqual({ topic: 'fuo', version: 2, places: [{ highlight: MARK.id, anchor: MARK.anchor, quote: 'diagnose first' }] });

    // 7. Delete takes the stroke and the highlight in one change: "1 stroke and a highlight deleted."
    const both = deleteChange(newId(), 'fuo', 2, caught)!;
    expect(both.body).toMatchObject({ erase: caught.strokes, hide: [MARK.id] });
    expect(deletedWords(caught)).toBe('1 stroke and a highlight deleted.');

    // 8. A loop round printed words alone selects them: the selection pill comes.
    const words = caughtWords(box(0, 178, 100, 210), [PLACED]);
    expect(pillFor({ strokes: [], marks: [], words })).toEqual({ kind: 'selection', picked: { anchor: { block: 'b-b', range: [0, 10] }, quote: 'In classic' } });

    // 9. Done puts the lasso down: the next pen touch writes.
    expect(penMode(mode, { kind: 'done' }).tool).toBe('pen');
  });
});
