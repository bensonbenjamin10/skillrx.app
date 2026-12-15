import type { Highlight, InkPoint } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { createSelectionStore } from '../../rx/selectionStore';
import type { HighlightList } from '../../rx/useHighlights';
import type { HitLine } from '../pen/hit';
import { createPenStore, createSignal } from '../pen/store';
import type { SendOutcome } from '../save/saver';
import { askAbout, createLassoControl, type LassoShown, type Measured } from './control';
import { LOOP_FADE_MS, LOOP_FADE_OUT_MS } from './look';
import type { PlacedText } from './words';

const TEXT = 'In classic FUO the rule is diagnose first, treat second.';
const PLACED: PlacedText = { anchor: { block: 'b-b' }, text: TEXT, x: 0, y: 180, lines: [{ text: TEXT, x: 0, y: 0, width: TEXT.length * 10, height: 28 }] };
const at = TEXT.indexOf('diagnose');
const mark = (id: string, from: number, to: number): Highlight => ({ id, anchor: { block: 'b-b', range: [from, to] }, origin: 'doctor', askId: null, label: null, style: 'highlight', colour: 'yellow', version: 2, fits: true, at: '2026-12-15T10:00:00.000Z' });
const HL = mark('88888888-8888-4888-8888-000000000001', at, at + 'diagnose first'.length);
const STROKE: HitLine = { id: 's-1', points: [{ x: 300, y: 80 }, { x: 340, y: 82 }], width: 2 };
const BESIDE: HitLine = { id: 's-2', points: [{ x: 400, y: 196 }, { x: 430, y: 198 }], width: 2 };
const box = (x0: number, y0: number, x1: number, y1: number): InkPoint[] => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
const tick = () => new Promise((r) => setTimeout(r, 0));

/** The list as My marks keeps it, enough to see what the lasso does to it. */
function fakeList() {
  const held = new Set<string>();
  const log: string[] = [];
  const list: HighlightList = {
    add: () => {},
    drop: () => {},
    refresh: () => void log.push('refresh'),
    hold: (id) => void (held.add(id), log.push(`hold ${id.slice(-1)}`)),
    back: (id, h) => void (held.delete(id), log.push(`${h ? 'back' : 'gone'} ${id.slice(-1)}`)),
    holds: (id) => held.has(id),
    pend: () => {},
    unpend: () => {},
  };
  return { list, log, held };
}

function setup(opts: { outcome?: SendOutcome } = {}) {
  const shown = createSignal<LassoShown | null>(null);
  const store = createPenStore();
  const selection = createSelectionStore();
  const { list, log, held } = fakeList();
  const said: string[] = [];
  const asked: unknown[] = [];
  const announced: string[] = [];
  const logged: string[] = [];
  const pending: { run: () => void; ms: number }[] = [];
  let n = 0;
  const settledAsk: [string, number][] = [];
  const c = createLassoControl({
    shown,
    store,
    now: () => ({
      topic: 'fuo',
      version: 2,
      hooks: { ask: (p) => void asked.push(p), selection, all: [HL], list },
      say: (text) => void said.push(text),
      settled: opts.outcome ? (id, step) => (settledAsk.push([id, step]), Promise.resolve(opts.outcome!)) : undefined,
    }),
    newId: () => `99999999-9999-4999-8999-${String(++n).padStart(12, '0')}`,
    announce: (t) => void announced.push(t),
    log: (code) => void logged.push(code),
    timers: { set: (run, ms) => pending.push({ run, ms }) - 1, clear: (h) => void (pending[h as number] = { run: () => {}, ms: -1 }) },
  });
  store.subscribe(c.stepped);
  selection.subscribe(c.selected);
  const measured = (m: Partial<Measured> = {}): Promise<Measured> => Promise.resolve({ lines: [], placed: [PLACED], window: { x: 0, y: 0 }, ...m });
  return { c, shown, store, selection, log, held, said, asked, announced, logged, pending, settledAsk, measured };
}

const LOOP_MARK = box(260, 170, 440, 214);
const LOOP_INK = box(280, 60, 360, 100);

describe('the lasso’s decisions (review M5)', () => {
  it('Delete hides her highlight; Undo brings it back; Redo takes it again; one change, one Undo', async () => {
    const t = setup();
    let done = 0;
    await t.c.closed(LOOP_MARK, t.measured({ lines: [STROKE, BESIDE] }), () => done++);
    expect(done).toBe(1);
    expect(t.shown.get()?.pill).toEqual({ kind: 'actions', actions: ['ask', 'delete'] });
    expect(t.announced).toEqual(['Circled on the note. Ask Rx and Delete are ready.']);
    t.c.act('delete');
    expect(t.shown.get()).toBeNull();
    expect(t.store.get().changes).toHaveLength(1);
    expect(t.store.get().changes[0]!.body).toMatchObject({ erase: ['s-2'], hide: [HL.id] });
    expect(t.said).toEqual(['1 stroke and a highlight deleted.']);
    expect(t.log).toEqual(['hold 1']);
    t.store.undo();
    expect(t.log).toEqual(['hold 1', 'back 1']);
    t.store.redo();
    expect(t.log).toEqual(['hold 1', 'back 1', 'hold 1']);
    // A loop round the same place now: the held highlight is not caught again.
    await t.c.closed(LOOP_MARK, t.measured(), () => {});
    expect(t.shown.get()?.pill).not.toEqual({ kind: 'actions', actions: ['ask', 'delete'] });
  });

  it('a hide the server took is room made; one it refused brings the mark back (L1, L2)', async () => {
    const took = setup({ outcome: 'taken' });
    await took.c.closed(LOOP_MARK, took.measured(), () => {});
    took.c.act('delete');
    await tick();
    expect(took.settledAsk).toEqual([[took.store.get().changes[0]!.id, 1]]);
    expect(took.log).toEqual(['hold 1', 'gone 1']);

    const refused = setup({ outcome: 'dropped' });
    await refused.c.closed(LOOP_MARK, refused.measured(), () => {});
    refused.c.act('delete');
    await tick();
    expect(refused.log).toEqual(['hold 1', 'back 1', 'refresh']);
    expect(refused.logged).toEqual(['READER_LASSO_HIDE_DROPPED']);
    // Its Undo no longer touches the mark: the server never hid it.
    refused.store.undo();
    expect(refused.log).toEqual(['hold 1', 'back 1', 'refresh']);
  });

  it('an answer to a send the store has moved past is ignored (the Undo’s own send decides)', async () => {
    const t = setup({ outcome: 'taken' });
    await t.c.closed(LOOP_MARK, t.measured(), () => {});
    t.c.act('delete');
    t.store.undo();
    await tick();
    expect(t.log).toEqual(['hold 1', 'back 1']);
  });

  it('a stale measure never shows an old loop’s pill, and still ends its live loop', async () => {
    const t = setup();
    let release!: (m: Measured) => void;
    const slow = new Promise<Measured>((r) => (release = r));
    const ends: string[] = [];
    const first = t.c.closed(LOOP_MARK, slow, () => ends.push('first'));
    await t.c.closed(LOOP_INK, t.measured({ lines: [STROKE], placed: [] }), () => ends.push('second'));
    expect(t.shown.get()?.pill).toEqual({ kind: 'actions', actions: ['delete'] });
    release({ lines: [], placed: [PLACED], window: null });
    await first;
    expect(t.shown.get()?.loop).toBe(LOOP_INK);
    expect(ends).toEqual(['second', 'first']);
  });

  it('a tap (a loop too small) lets go at once; another tool or Done lets go', async () => {
    const t = setup();
    await t.c.closed(LOOP_INK, t.measured({ lines: [STROKE], placed: [] }), () => {});
    expect(t.shown.get()).not.toBeNull();
    let done = 0;
    await t.c.closed([{ x: 1, y: 1 }, { x: 2, y: 2 }], t.measured(), () => done++);
    expect(t.shown.get()).toBeNull();
    expect(done).toBe(1);
    await t.c.closed(LOOP_INK, t.measured({ lines: [STROKE], placed: [] }), () => {});
    t.c.letGo();
    expect(t.shown.get()).toBeNull();
  });

  it('printed words go to the selection; its own hand-off keeps the loop, which fades out (L6, L7)', async () => {
    const t = setup();
    await t.c.closed(box(0, 170, 100, 214), t.measured(), () => {});
    expect(t.selection.get()?.picked).toEqual({ anchor: { block: 'b-b', range: [0, 10] }, quote: 'In classic' });
    expect(t.shown.get()?.pill.kind).toBe('selection');
    expect(t.announced).toEqual(['Words selected.']);
    expect(t.pending[0]!.ms).toBe(LOOP_FADE_MS);
    t.pending[0]!.run();
    expect(t.shown.get()?.fading).toBe(true);
    expect(t.pending[1]!.ms).toBe(LOOP_FADE_OUT_MS);
    t.pending[1]!.run();
    expect(t.shown.get()).toBeNull();
    // The words stay selected after the loop has gone.
    expect(t.selection.get()).not.toBeNull();
  });

  it('a loop round nothing says so, and fades', async () => {
    const t = setup();
    await t.c.closed(box(600, 600, 700, 700), t.measured(), () => {});
    expect(t.shown.get()?.pill).toEqual({ kind: 'none' });
    expect(t.announced).toEqual(['Nothing circled.']);
  });

  it('two pills never stack: a new loop clears the selection, a new selection lets go of the loop (M2)', async () => {
    const t = setup();
    await t.c.closed(box(0, 170, 100, 214), t.measured(), () => {});
    expect(t.selection.get()).not.toBeNull();
    // She starts a loop round a stroke: the selection (and its pill) goes.
    t.c.started();
    expect(t.selection.get()).toBeNull();
    await t.c.closed(LOOP_INK, t.measured({ lines: [STROKE], placed: [] }), () => {});
    expect(t.shown.get()?.pill.kind).toBe('actions');
    // A long press selects a part: the lasso's pill goes.
    t.selection.set({ picked: { anchor: { block: 'b-a' }, quote: 'x' }, at: { x: 0, top: 0, bottom: 0 } });
    expect(t.shown.get()).toBeNull();
  });

  it('Ask Rx asks about the caught marks’ place: several in one part together (L8)', async () => {
    const t = setup();
    await t.c.closed(LOOP_MARK, t.measured(), () => {});
    t.c.act('ask');
    expect(t.asked).toEqual([{ anchor: HL.anchor, quote: 'diagnose first' }]);
    expect(t.shown.get()).toBeNull();
    const two = mark('88888888-8888-4888-8888-000000000002', TEXT.indexOf('treat'), TEXT.indexOf('treat') + 5);
    const other = { ...mark('88888888-8888-4888-8888-000000000003', 0, 2), anchor: { block: 'b-c', range: [0, 2] as [number, number] } };
    const caught = (ms: Highlight[], quotes: string[]) => ({ strokes: [], words: null, marks: ms.map((highlight, i) => ({ highlight, quote: quotes[i]! })) });
    expect(askAbout(caught([HL, two], ['diagnose first', 'treat']))).toEqual({ anchor: { block: 'b-b', range: [at, TEXT.indexOf('treat') + 5] }, quote: 'diagnose first … treat' });
    expect(askAbout(caught([HL, other], ['diagnose first', 'In']))).toEqual({ anchor: HL.anchor, quote: 'diagnose first' });
  });
});
