import type { Block, Highlight, InkPoint } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { newAttemptId } from '../../model';
import type { Picked } from '../../rx/anchor';
import type { SelectionStore } from '../../rx/selectionStore';
import type { HighlightList } from '../../rx/useHighlights';
import type { InkLine } from '../engine';
import { announce } from '../focus';
import type { InkOrigin, Registry } from '../registry';
import { hitLinesOf } from '../pen/commit';
import { measureOrigins } from '../pen/measure';
import type { PenMode } from '../pen/mode';
import { createSignal, type PenStore } from '../pen/store';
import { askOf, deleteChange, deletedWords, pillFor, type Caught, type LassoAction, type LassoPill } from './caught';
import { LassoLoop } from './LassoLoop';
import { LassoPillView } from './LassoPillView';
import { LOOP_FADE_MS } from './look';
import { boundsOf, caughtStrokes, isLoop } from './loop';
import { createLassoTexts, type LassoText, type LassoTexts } from './texts';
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

/** A loop on the note now: where it is (the pen surface's px), what it caught and the pill for it. */
export interface LassoShown {
  loop: readonly InkPoint[];
  caught: Caught;
  pill: LassoPill;
}

/** What the pen's surface is given for the lasso (`PenWiring.lasso`). */
export interface LassoWiring {
  texts: LassoTexts;
  /** The pen lifted after drawing a loop (`surface`: the pen surface's view, which the points are measured in). */
  closed: (loop: readonly InkPoint[], surface: unknown) => void;
  letGo: () => void;
  /** The loop, drawn inside the pen's surface so it scrolls with the note. */
  overlay: ReactNode;
}

interface Args {
  mode: PenMode;
  store: PenStore;
  topic: string;
  version: number;
  blocks: readonly Block[];
  origins: Registry<InkOrigin>;
  over: { current: ReadonlyMap<string, readonly InkLine[]> };
  /** The line over the foot of the note, with Undo while change `id` is the last done. */
  say: (text: string, id: string) => void;
  hooks?: LassoHooks;
}

type Measurable = { measureLayout?: (to: unknown, ok: (x: number, y: number, w: number, h: number) => void, fail?: () => void) => void; measureInWindow?: (ok: (x: number, y: number) => void) => void };

/** The note's laid-out text parts near the loop, placed in the pen surface's px, in the note's order. */
function placeTexts(texts: readonly LassoText[], surface: unknown, loop: readonly InkPoint[]): Promise<PlacedText[]> {
  const b = boundsOf(loop);
  if (!b) return Promise.resolve([]);
  return Promise.all(
    texts.map(
      (t) =>
        new Promise<PlacedText | null>((resolve) => {
          const view = t.view() as Measurable | null;
          const lines = t.lines();
          if (!view?.measureLayout || !surface || !lines.length) return resolve(null);
          view.measureLayout(surface, (x, y, _w, h) => resolve(y > b.y + b.height || y + h < b.y ? null : { anchor: t.anchor, text: t.text, x, y, lines }), () => resolve(null));
        }),
    ),
  ).then((all) => all.filter((t): t is PlacedText => t !== null).sort((p, q) => p.y - q.y || p.x - q.x));
}

/**
 * The pen's lasso in the reader (R1-169; Decision Log D-78; boards PenLassoTablet, PenLassoPhone, PenLassoPhoneMarks,
 * PenLassoStates). She draws a loop with the lasso; on lift, what it caught decides the pill (`pillFor`): her ink alone
 * offers Delete; her word marks offer Ask Rx (and Make a card, once a route makes one) and Delete; printed words alone
 * are selected and the selection pill comes; nothing, and the loop fades. Delete is one change in the note's store
 * (strokes erased, marks hidden), saved by the ink queue like an eraser sweep, with one Undo. The loop is let go by a
 * new loop, a tap (a loop round nothing), another tool, or Done.
 */
export function useLasso(args: Args): { wiring: LassoWiring; pill: ReactNode } {
  const now = useRef(args);
  now.current = args;
  const [texts] = useState(createLassoTexts);
  const [shown] = useState(() => createSignal<LassoShown | null>(null));
  const turn = useRef(0);
  const fade = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Marks a Delete hid, by its change: held off the screen while it is applied, back on its Undo. */
  const hid = useRef(new Map<string, { marks: readonly Highlight[]; held: boolean }>());

  const letGo = useCallback(() => {
    turn.current++;
    if (fade.current) clearTimeout(fade.current);
    fade.current = null;
    shown.set(null);
  }, [shown]);

  const closed = useCallback(
    (loop: readonly InkPoint[], surface: unknown) => {
      letGo();
      if (!isLoop(loop)) return;
      const mine = turn.current;
      const a = now.current;
      const over = a.over.current;
      void Promise.all([measureOrigins(surface, a.origins, a.blocks)([...over.keys()]), a.hooks ? placeTexts(texts.all(), surface, loop) : Promise.resolve([])])
        .then(([rects, placed]) => {
          if (mine !== turn.current) return;
          const strokes = caughtStrokes(loop, hitLinesOf(over, rects));
          const h = now.current.hooks;
          const marks = h ? caughtMarks(loop, placed, h.all.filter((x) => x.fits && !h.list.holds(x.id))) : [];
          const words = h && !strokes.length && !marks.length ? caughtWords(loop, placed) : null;
          const caught = { strokes, marks, words };
          const pill = pillFor(caught);
          shown.set({ loop, caught, pill });
          if (pill.kind === 'selection' && h) selectWords(h.selection, pill.picked, loop, surface);
          if (pill.kind === 'actions') return announce(pill.actions.length === 1 ? 'Circled on the note. Delete is ready.' : 'Circled on the note. Ask Rx and Delete are ready.');
          fade.current = setTimeout(() => mine === turn.current && letGo(), LOOP_FADE_MS);
        })
        .catch((err: unknown) => console.warn('READER_LASSO_FAILED', err instanceof Error ? err.name : 'UNKNOWN'));
    },
    [letGo, shown, texts],
  );

  const onAction = useCallback(
    (action: LassoAction) => {
      const s = shown.get();
      const a = now.current;
      if (!s) return;
      if (action === 'ask') {
        const picked = askOf(s.caught);
        letGo();
        if (picked) a.hooks?.ask(picked);
        return;
      }
      if (action === 'delete') {
        const id = newAttemptId();
        const change = deleteChange(id, a.topic, a.version, s.caught);
        letGo();
        if (!change) return;
        hid.current.set(id, { marks: s.caught.marks.map((m) => m.highlight), held: false });
        a.store.make(change);
        a.say(deletedWords(s.caught), id);
        return;
      }
      // Make a card and Turn into text are left out of the pill until they can work (`MAKE_A_CARD`, `TURN_INTO_TEXT`).
      console.warn('READER_LASSO_NOT_BUILT', action);
    },
    [shown, letGo],
  );

  // A Delete hides her marks while it is applied: Undo brings them back on the screen, Redo takes them again.
  const { store } = args;
  useEffect(
    () =>
      store.subscribe(() => {
        const list = now.current.hooks?.list;
        if (!list) return;
        for (const c of store.get().changes) {
          const h = hid.current.get(c.id);
          if (!h || h.held === c.applied) continue;
          h.held = c.applied;
          for (const m of h.marks) if (c.applied) list.hold(m.id);
          else list.back(m.id, m);
        }
      }),
    [store],
  );
  // Another tool, Done or Back let go of the loop.
  const { open, tool } = args.mode;
  useEffect(() => {
    if (!open || tool !== 'lasso') letGo();
  }, [open, tool, letGo]);
  useEffect(() => () => void (fade.current && clearTimeout(fade.current)), []);

  const overlay = useMemo(() => <LassoLoop shown={shown} />, [shown]);
  const wiring = useMemo<LassoWiring>(() => ({ texts, closed, letGo, overlay }), [texts, closed, letGo, overlay]);
  return { wiring, pill: <LassoPillView shown={shown} onAction={onAction} /> };
}

/** Printed words caught: the note's selection takes them, placed in the window above and below the loop. */
function selectWords(selection: SelectionStore, picked: Picked, loop: readonly InkPoint[], surface: unknown) {
  const b = boundsOf(loop);
  const view = surface as Measurable | null;
  if (!b || !view?.measureInWindow) return;
  view.measureInWindow((x, y) => selection.set({ picked, at: { x: x + b.x + b.width / 2, top: y + b.y, bottom: y + b.y + b.height } }));
}
