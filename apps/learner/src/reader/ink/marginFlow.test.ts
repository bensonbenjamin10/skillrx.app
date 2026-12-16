import { ApiCallError } from '@skillrx/api-client';
import { InkChangeBody, type InkFrameEntry, type InkStroke } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { decodeInk, placeMargin } from './engine';
import { foldMargin, marginInPlace } from './margin';
import { ERASER_RADIUS, sweepHits, type OriginRect } from './pen/hit';
import { strokeChange } from './pen/commit';
import { marginHitLines } from './pen/margin';
import { eraseChange, placeOf, shownLines, wire } from './pen/steps';
import { createPenStore } from './pen/store';
import { planInk } from './plan';
import { fakeInkServer } from './save/fakeServer';
import { createInkSaver, type SaverDeps } from './save/saver';
import { inkRows, inkSpots } from '../marks/inkRows';
import { sectionsOf } from '../model';
import { BLOCKS, EVERY, TABLET_HERE, WEB_HERE } from './testInk';

let n = 0;
const newId = () => `99999999-9999-4999-8999-${String(++n).padStart(12, '0')}`;
const r = (block: string, x: number, y: number, width: number, height: number): OriginRect => ({ block, x, y, width, height, own: false, space: 'px' });
/** The seam's reader frames (`readerLayoutFor`, its own tests): a Tab S9 Ultra on its side with the list away, upright, a phone. */
const WIDE = { marginLeft: 545, marginRight: 545, contentWidth: 600 };
const UPRIGHT = { marginLeft: 229, marginRight: 229, contentWidth: 600 };
const PHONE = { marginLeft: 34, marginRight: 20, contentWidth: 336 };
const deps = (over: Partial<SaverDeps>): SaverDeps => ({ change: vi.fn(), sync: vi.fn(), keep: () => {}, online: () => true, wait: async () => {}, log: () => {}, ...over });

/** What the list returns for the changes the server holds (the list's `side` and frame per change), as a server would. */
function listOf(bodies: readonly { id: string; body: InkChangeBody }[]): { strokes: InkStroke[]; frames: InkFrameEntry[] } {
  const strokes: InkStroke[] = [];
  const frames: InkFrameEntry[] = [];
  for (const { id, body } of bodies) {
    if (!body.add || !body.frame) continue;
    frames.push({ ...body.frame, id });
    for (const a of body.add) strokes.push({ ...a, ...placeOf(BLOCKS, a.block), frame: id, version: 2, fits: true, at: '2026-12-16T09:40:00.000Z' });
  }
  return { strokes, frames };
}

/**
 * Narrative (R1-174; pen margin boards, D-86): a doctor reading on her tablet held on its side writes "definite = 2M…"
 * in the right margin beside the Duke criteria paragraph → it is saved with its side → she turns the tablet upright: it
 * stays with its paragraph, folded into the paragraph's tab as the margin is narrower than the note → on the web
 * it stands beside the paragraph, read-only, at the web's own column → My marks lists it as a margin note → back on the
 * tablet she erases it with one sweep in the margin, and the erase is saved.
 */
describe('a doctor writes a margin note on her tablet and finds it everywhere', () => {
  it('write in the right margin → saved with its side → beside its block at another width → the web → erase it', async () => {
    // 1. On her tablet on its side (1,690 by 1,058, the list put away): a 600 column with 545 of margin either side.
    const wide = WIDE;
    const columnLeft = wide.marginLeft;
    const ROWS = [r('h-1', columnLeft, 0, 600, 54), r('b-a', columnLeft, 54, 600, 140), r('b-b', columnLeft, 194, 600, 140)];
    const RECTS = ROWS.map((x) => ({ ...x, height: x.height - 14 }));
    const writing = { topic: 'ie', version: 2, blocks: BLOCKS, here: { ...TABLET_HERE, columnWidth: wide.contentWidth }, device: 'tablet' as const, newId, rowsNear: async () => ROWS };
    const store = createPenStore();
    const brace = [{ x: 1160, y: 60 }, { x: 1170, y: 90 }, { x: 1160, y: 120 }];
    const words = [{ x: 1185, y: 70 }, { x: 1340, y: 72 }, { x: 1185, y: 100 }, { x: 1420, y: 102 }];
    for (const points of [brace, words]) store.make((await strokeChange({ tool: 'pen', colour: 'blue', points }, async () => RECTS, writing))!);
    const written = store.get().changes;
    expect(written.flatMap((c) => c.body.add!.map((a) => [a.block, a.side]))).toEqual([['b-a', 'right'], ['b-a', 'right']]);

    // 2. Saved: each change is a body the contract takes, and the server keeps both strokes.
    const server = fakeInkServer();
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync }));
    for (const c of written) {
      expect(InkChangeBody.safeParse(wire(c)).success).toBe(true);
      saver.add({ id: c.id, topic: 'ie', step: c.step, applied: true }, wire(c));
    }
    await saver.pump(true);
    expect(server.shown()).toHaveLength(2);

    // 3. The list comes back with `side`: on the tablet it stands beside b-a, never in a "Written on your tablet" card.
    const list = listOf(written.map((c) => ({ id: c.id, body: c.body })));
    const lines = decodeInk(list.strokes, list.frames).lines;
    expect(lines.map((l) => l.side)).toEqual(['right', 'right']);
    const planAt = (here: typeof TABLET_HERE) => planInk({ lines, blocks: BLOCKS, every: EVERY, here, sizes: new Map(), stale: false });
    const room = (l: typeof wide) => ({ left: l.marginLeft, right: l.marginRight });
    expect(foldMargin(planAt(writing.here).margin.get('b-a')!, room(wide), 600).shown).toHaveLength(2);

    // 4. Upright (1,058 by 1,690), the column keeps its width and the note its paragraph, never a card; its margin (229)
    // is narrower than the note (275 past the edge), so it folds into the paragraph's tab (board MarginPortrait).
    const upright = UPRIGHT;
    const p = planAt({ ...TABLET_HERE, columnWidth: upright.contentWidth });
    expect(p.cards.size).toBe(0);
    expect(foldMargin(p.margin.get('b-a')!, room(upright), upright.contentWidth).folded).toHaveLength(2);
    expect(marginInPlace(p.margin, room(upright), upright.contentWidth, false).size).toBe(0);
    // A phone folds it always (board MarginPhone).
    const phone = PHONE;
    expect(foldMargin(p.margin.get('b-a')!, room(phone), phone.contentWidth, true).folded).toHaveLength(2);

    // 5. The web (1,440 wide: a 680 column): beside the paragraph, at the same distance from the web column's right edge.
    const web = planAt(WEB_HERE);
    expect(web.margin.get('b-a')).toHaveLength(2);
    expect([...web.cards.values()].flat()).toEqual([]);
    const first = lines[0]!;
    expect(placeMargin(first, WEB_HERE.columnWidth).points[0]!.x - WEB_HERE.columnWidth).toBeCloseTo(placeMargin(first, 600).points[0]!.x - 600);

    // 6. My marks lists it as a margin note on its section.
    const rows = inkRows(inkSpots(lines), BLOCKS, sectionsOf(BLOCKS), EVERY, new Map());
    expect(rows.map((x) => [x.heading, x.key])).toEqual([['Margin note · One', 'ink:margin:b-a']]);

    // 7. Back on the tablet on its side, one eraser sweep through the margin takes both strokes: one change, saved.
    const inPlace = marginInPlace(planAt(writing.here).margin, room(wide), 600, false);
    const hits = sweepHits({ x: 1150, y: 80 }, { x: 1300, y: 86 }, marginHitLines(inPlace, ROWS), ERASER_RADIUS);
    expect(new Set(hits).size).toBe(2);
    const erase = eraseChange(newId(), 'ie', 2, hits);
    store.make(erase);
    expect(shownLines(lines, store.get())).toEqual([]);
    saver.add({ id: erase.id, topic: 'ie', step: 1, applied: true }, wire(erase));
    await saver.pump(true);
    expect(server.shown()).toEqual([]);
  });

  it('an older core refuses the side whole (400): the change is dropped, logged, and the queue goes on', async () => {
    const log = vi.fn();
    const server = fakeInkServer();
    const change = vi.fn(async (id: string, b: InkChangeBody) => {
      if (b.add?.some((a) => a.side)) throw new ApiCallError('VALIDATION_FAILED' as never, 'bad', 400, 't-1');
      return server.change(id, b);
    });
    const saver = createInkSaver(deps({ change, log }));
    const ROWS = [r('b-a', 545, 0, 600, 140)];
    const writing = { topic: 'ie', version: 2, blocks: BLOCKS, here: { ...TABLET_HERE, columnWidth: 600 }, device: 'tablet' as const, newId, rowsNear: async () => ROWS };
    const margin = (await strokeChange({ tool: 'pen', colour: 'red', points: [{ x: 1200, y: 20 }, { x: 1300, y: 30 }] }, async () => ROWS, writing))!;
    const onColumn = (await strokeChange({ tool: 'pen', colour: 'red', points: [{ x: 600, y: 20 }, { x: 700, y: 30 }] }, async () => ROWS, writing))!;
    saver.add({ id: margin.id, topic: 'ie', step: 1, applied: true }, wire(margin));
    saver.add({ id: onColumn.id, topic: 'ie', step: 1, applied: true }, wire(onColumn));
    await saver.pump(true);
    expect(log).toHaveBeenCalledWith('READER_PEN_MARGIN_REFUSED', { code: 'VALIDATION_FAILED' });
    expect(saver.queue().sends).toEqual([]);
    expect(saver.refused('ie').has(margin.lines[0]!.id)).toBe(true);
    expect(server.shown()).toEqual([onColumn.lines[0]!.id]);
  });

  it('a left note, and one beside a picture, come back where the pen wrote them; one at the screen edge stays (L11, M2)', async () => {
    const columnLeft = WIDE.marginLeft;
    const ROWS = [r('b-a', columnLeft, 54, 600, 140), r('b-photo', columnLeft, 194, 600, 400)];
    // The picture's ink origin (box ink) is its frame in the column; a stroke starting beside it is outside it.
    const RECTS = [{ ...ROWS[0]!, height: 126 }, { ...ROWS[1]!, height: 386, space: 'box' as const }];
    const writing = { topic: 'ie', version: 2, blocks: BLOCKS, here: { ...TABLET_HERE, columnWidth: 600 }, device: 'tablet' as const, newId, rowsNear: async () => ROWS };
    const pen = [{ x: 120, y: 80 }, { x: 300, y: 120 }];
    const besidePicture = [{ x: 1300, y: 260 }, { x: 1400, y: 300 }];
    // 4 px from the right edge of the 1,690 window (the column ends at 1,145: 545 of margin).
    const atEdge = [{ x: 1500, y: 100 }, { x: 1686, y: 130 }];
    const changes = [];
    for (const points of [pen, besidePicture, atEdge]) changes.push((await strokeChange({ tool: 'pen', colour: 'red', points }, async () => RECTS, writing))!);
    const adds = changes.map((c) => c.body.add![0]!);
    expect(adds.map((a) => [a.block, a.side, a.space])).toEqual([['b-a', 'left', 'px'], ['b-photo', 'right', 'px'], ['b-a', 'right', 'px']]);
    // A margin note carries no block width, beside a picture too: its bounds come from the column and its side.
    expect(changes.map((c) => c.body.frame?.blockWidths)).toEqual([undefined, undefined, undefined]);
    for (const c of changes) expect(InkChangeBody.safeParse(wire(c)).success).toBe(true);

    const list = listOf(changes.map((c) => ({ id: c.id, body: c.body })));
    const lines = decodeInk(list.strokes, list.frames).lines;
    const [left, picture, edge] = lines as [(typeof lines)[0], (typeof lines)[0], (typeof lines)[0]];
    // Drawn where the pen was: the row's x plus the placed point is the pen's point (to the codec's tenth of a px).
    const drawn = (l: typeof left, row: OriginRect, width: number) => {
      const p = placeMargin(l, width).points[0]!;
      return { x: p.x + row.x, y: p.y + row.y };
    };
    expect(drawn(left, ROWS[0]!, 600).x).toBeCloseTo(120, 0);
    expect(drawn(left, ROWS[0]!, 600).y).toBeCloseTo(80, 0);
    expect(drawn(picture, ROWS[1]!, 600).x).toBeCloseTo(1300, 0);
    expect(drawn(picture, ROWS[1]!, 600).y).toBeCloseTo(260, 0);
    // On the web (a 680 column at 380 from the window's left), the left note keeps its distance from the left edge.
    const webRow = r('b-a', 380, 54, 680, 140);
    expect(drawn(left, webRow, 680).x - webRow.x).toBeCloseTo(120 - columnLeft, 0);

    // The note written up to the screen's edge stands in place: it does not fold the moment the pen lifts.
    const plan = planInk({ lines, blocks: BLOCKS, every: EVERY, here: writing.here, sizes: new Map(), stale: false });
    expect(foldMargin(plan.margin.get('b-a')!, { left: WIDE.marginLeft, right: WIDE.marginRight }, 600).folded).toEqual([]);
    expect(edge.side).toBe('right');
  });
});

