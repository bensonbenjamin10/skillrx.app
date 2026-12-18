import type { Highlight, InkPoint } from '@skillrx/contracts';
import type { Picked } from '../../rx/anchor';
import type { SelectionAt, SelectionStore } from '../../rx/selectionStore';
import type { HighlightList } from '../../rx/useHighlights';
import type { HitLine } from '../pen/hit';
import type { PenStore, Signal } from '../pen/store';
import type { SendOutcome } from '../save/saver';
import { askOf, deleteChange, deletedWords, pillFor, type Caught, type LassoAction, type LassoPill } from './caught';
import { LOOP_FADE_MS, LOOP_FADE_OUT_MS } from './look';
import { boundsOf, caughtStrokes, isLoop } from './loop';
import { caughtMarks, caughtWords, type PlacedText } from './words';

/** What the reader's Ask Rx, selection and highlights give the lasso. Absent: ink only (Delete). */
export interface LassoHooks {
  /** Ask Rx's own start, as the selection pill's Ask Rx calls it. */
  ask: (picked: Picked) => void;
  /** The note's selection: printed words caught go here, and the selection pill comes. */
  selection: SelectionStore;
  /** Her highlights as the server has them. */
  all: readonly Highlight[];
  list: HighlightList;
}

/** A loop on the note now: where it is (the pen surface's px), what it caught and the pill for it. `fading`: going. */
export interface LassoShown {
  loop: readonly InkPoint[];
  caught: Caught;
  pill: LassoPill;
  fading?: boolean;
}

/** What the surface measured for one loop: her strokes' hit lines, the text parts near it, and the surface in the window. */
export interface Measured {
  lines: readonly HitLine[];
  placed: readonly PlacedText[];
  window: { x: number; y: number } | null;
}

/** What the lasso reads at the moment it acts (the reader's latest). */
export interface LassoNow {
  topic: string;
  version: number;
  hooks?: LassoHooks;
  /** The line over the foot of the note, with Undo while change `id` is the last done. */
  say: (text: string, id: string) => void;
  /** What became of the send of change `id` at `step` (`usePenSaving`); null: not handed to the saver. */
  settled?: (id: string, step: number) => Promise<SendOutcome | null>;
}

export interface Timers {
  set: (run: () => void, ms: number) => unknown;
  clear: (handle: unknown) => void;
}

export interface LassoDeps {
  shown: Signal<LassoShown | null>;
  store: PenStore;
  now: () => LassoNow;
  newId: () => string;
  announce: (text: string) => void;
  log: (code: string) => void;
  timers: Timers;
}

export interface LassoControl {
  /** The pen starts a new loop: the last loop is let go, and so is the note's selection (review M2). */
  started: () => void;
  /**
   * The pen lifted after a loop. `measured`: what the surface measured for it. `done` is called once the loop is shown
   * (or nothing will be), so the live loop is kept until then and nothing blinks (review M3).
   */
  closed: (loop: readonly InkPoint[], measured: Promise<Measured>, done: () => void) => Promise<void>;
  letGo: () => void;
  act: (action: LassoAction) => void;
  /** The note's store changed: marks a Delete hid are held off while it is applied, and back on its Undo. */
  stepped: () => void;
  /** The note's selection changed: a selection the lasso did not make lets go of the loop (review M2). */
  selected: () => void;
  dispose: () => void;
}

/**
 * What Ask Rx is asked about: one place. Her marks caught in one part are asked about together, the range from the
 * first to the last (review L8); marks in several parts ask about the first (Ask Rx takes one place).
 */
export function askAbout(c: Caught): Picked | null {
  const first = c.marks[0];
  if (!first || c.marks.length === 1) return askOf(c);
  const a = first.highlight.anchor;
  const same = c.marks.every((m) => m.highlight.anchor.block === a.block && (m.highlight.anchor.part ?? '') === (a.part ?? '') && m.highlight.anchor.cell === a.cell);
  if (!same) return askOf(c);
  const ranges = c.marks.map((m) => m.highlight.anchor.range);
  const quote = c.marks.map((m) => m.quote).join(' … ');
  if (ranges.some((r) => !r)) {
    const { range: _, ...whole } = a;
    return { anchor: whole, quote };
  }
  const from = Math.min(...ranges.map((r) => r![0]));
  const to = Math.max(...ranges.map((r) => r![1]));
  return { anchor: { ...a, range: [from, to] }, quote };
}

/**
 * The lasso's decisions (R1-169), apart from React and the device so they can be tested: what a loop caught and its
 * pill, the loop kept until shown, letting go, the hand-off to the note's selection, Delete with its marks held off
 * the screen (and back on Undo, off again on Redo), and what the server makes of that Delete: a hide it took is room
 * made in the note (review L2); a hide it refused brings her marks back (review L1).
 */
export function createLassoControl(deps: LassoDeps): LassoControl {
  const { shown, store, timers } = deps;
  let turn = 0;
  let fade: unknown = null;
  /** The selection the lasso made, so its own hand-off does not let go of the loop. */
  let mine: SelectionAt | null = null;
  /** Marks a Delete hid, by its change: held off the screen while it is applied. */
  const hid = new Map<string, { marks: readonly Highlight[]; held: boolean }>();

  const stopFade = () => {
    if (fade !== null) timers.clear(fade);
    fade = null;
  };
  const letGo = () => {
    turn++;
    stopFade();
    shown.set(null);
  };
  /** A loop with no pill stays a second, then fades out (PenLassoStates; review L6). */
  const fadeLater = (at: number) => {
    fade = timers.set(() => {
      const s = shown.get();
      if (at !== turn || !s) return;
      shown.set({ ...s, fading: true });
      fade = timers.set(() => at === turn && letGo(), LOOP_FADE_OUT_MS);
    }, LOOP_FADE_MS);
  };
  const select = (selection: SelectionStore, picked: Picked, loop: readonly InkPoint[], window: Measured['window']) => {
    const b = boundsOf(loop);
    if (!b || !window) return;
    mine = { picked, at: { x: window.x + b.x + b.width / 2, top: window.y + b.y, bottom: window.y + b.y + b.height } };
    selection.set(mine);
  };

  /** The server answered a send that hid marks; ignored once the change moved on (its later send decides). */
  const settle = (id: string, step: number, o: SendOutcome | null) => {
    const h = hid.get(id);
    const c = store.get().changes.find((x) => x.id === id);
    const list = deps.now().hooks?.list;
    if (!o || !h || !c || !list || c.step !== step || !c.applied) return;
    if (o === 'dropped') {
      deps.log('READER_LASSO_HIDE_DROPPED');
      hid.delete(id);
      for (const m of h.marks) list.back(m.id, m);
      list.refresh();
    } else if (o === 'taken') {
      // Off the note for good, and no longer counted against its limit: room made (the server's `hiddenByInk`).
      for (const m of h.marks) list.back(m.id);
    }
  };
  const watch = (id: string, step: number) => {
    const settled = deps.now().settled;
    if (!settled) return;
    void Promise.resolve()
      .then(() => settled(id, step))
      .then((o) => settle(id, step, o))
      .catch(() => deps.log('READER_LASSO_HIDE_UNKNOWN'));
  };

  return {
    started: () => {
      letGo();
      const sel = deps.now().hooks?.selection;
      if (sel?.get()) sel.set(null);
    },
    closed: (loop, measured, done) => {
      letGo();
      if (!isLoop(loop)) {
        done();
        return Promise.resolve();
      }
      const at = turn;
      return measured
        .then(({ lines, placed, window }) => {
          if (at !== turn) return;
          const h = deps.now().hooks;
          const strokes = caughtStrokes(loop, lines);
          const marks = h ? caughtMarks(loop, placed, h.all.filter((x) => x.fits && !h.list.holds(x.id))) : [];
          const words = h && !strokes.length && !marks.length ? caughtWords(loop, placed) : null;
          const caught = { strokes, marks, words };
          const pill = pillFor(caught);
          shown.set({ loop, caught, pill });
          if (pill.kind === 'actions') return deps.announce(pill.actions.length === 1 ? 'Circled on the note. Delete is ready.' : 'Circled on the note. Ask Rx and Delete are ready.');
          if (pill.kind === 'selection' && h) select(h.selection, pill.picked, loop, window);
          deps.announce(pill.kind === 'selection' ? 'Words selected.' : 'Nothing circled.');
          fadeLater(at);
        })
        .catch((err: unknown) => deps.log(`READER_LASSO_FAILED:${err instanceof Error ? err.name : 'UNKNOWN'}`))
        .finally(done);
    },
    letGo,
    act: (action) => {
      const s = shown.get();
      const a = deps.now();
      if (!s) return;
      if (action === 'ask') {
        const picked = askAbout(s.caught);
        letGo();
        if (picked) a.hooks?.ask(picked);
        return;
      }
      if (action === 'delete') {
        const id = deps.newId();
        const change = deleteChange(id, a.topic, a.version, s.caught);
        letGo();
        if (!change) return;
        if (s.caught.marks.length) hid.set(id, { marks: s.caught.marks.map((m) => m.highlight), held: false });
        store.make(change);
        a.say(deletedWords(s.caught), id);
        return;
      }
      // Make a card and Turn into text are left out of the pill until they can work (`MAKE_A_CARD`, `TURN_INTO_TEXT`).
      deps.log(`READER_LASSO_NOT_BUILT:${action}`);
    },
    stepped: () => {
      const list = deps.now().hooks?.list;
      if (!list) return;
      for (const c of store.get().changes) {
        const h = hid.get(c.id);
        if (!h || h.held === c.applied) continue;
        h.held = c.applied;
        for (const m of h.marks) {
          if (c.applied) list.hold(m.id);
          else list.back(m.id, m);
        }
        if (c.applied) watch(c.id, c.step);
      }
    },
    selected: () => {
      const s = deps.now().hooks?.selection.get();
      if (s && s !== mine && shown.get()) letGo();
      if (s !== mine) mine = null;
    },
    dispose: stopFade,
  };
}
