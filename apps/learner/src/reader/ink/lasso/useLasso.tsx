import type { Block, InkPoint } from '@skillrx/contracts';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { newAttemptId } from '../../model';
import type { InkLine } from '../engine';
import { announce } from '../focus';
import type { InkOrigin, Registry } from '../registry';
import { inkHitLines, type MarginSeen } from '../pen/measure';
import type { PenMode } from '../pen/mode';
import { createSignal, type PenStore } from '../pen/store';
import type { SendOutcome } from '../save/saver';
import { createLassoControl, type LassoHooks, type LassoShown, type Measured } from './control';
import { LassoLoop } from './LassoLoop';
import { LassoPillView } from './LassoPillView';
import { boundsOf } from './loop';
import { createLassoTexts, type LassoText, type LassoTexts } from './texts';
import type { PlacedText } from './words';
import { logCode } from '../log';

export type { LassoHooks, LassoShown } from './control';

/** What the pen's surface is given for the lasso (`PenWiring.lasso`). */
export interface LassoWiring {
  texts: LassoTexts;
  /** The pen starts a loop: the last one and the note's selection are let go (review M2). */
  started: () => void;
  /**
   * The pen lifted after drawing a loop (`surface`: the pen surface's view, which the points are measured in). `done`
   * is called once the loop is drawn in its place (or nothing will be): the live loop stays until then (review M3).
   */
  closed: (loop: readonly InkPoint[], surface: unknown, done: () => void) => void;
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
  /** Margin notes standing beside the column (R1-174): a loop round one catches it too. */
  margin?: MarginSeen;
  /** The line over the foot of the note, with Undo while change `id` is the last done. */
  say: (text: string, id: string) => void;
  /** What became of a change's send (`usePenSaving`): a Delete's hidden marks follow the server's answer. */
  settled?: (id: string, step: number) => Promise<SendOutcome | null>;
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

/** The surface's top left in the window: where a selection's bar is placed. */
const windowOf = (surface: unknown): Promise<Measured['window']> =>
  new Promise((resolve) => {
    const view = surface as Measurable | null;
    if (!view?.measureInWindow) return resolve(null);
    view.measureInWindow((x, y) => resolve({ x, y }));
  });

const timers = { set: (run: () => void, ms: number) => setTimeout(run, ms), clear: (h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>) };

/**
 * The pen's lasso in the reader (R1-169; Decision Log D-78; boards PenLassoTablet, PenLassoPhone, PenLassoPhoneMarks,
 * PenLassoStates). She draws a loop with the lasso; on lift, what it caught decides the pill (`pillFor`): her ink alone
 * offers Delete; her word marks offer Ask Rx (and Make a card, once a route makes one) and Delete; printed words alone
 * are selected and the selection pill comes; nothing, and the loop fades. Delete is one change in the note's store
 * (strokes erased, marks hidden), saved by the ink queue like an eraser sweep, with one Undo. The loop is let go by a
 * new loop, a tap, a new selection, another tool, or Done. The decisions are `createLassoControl`'s (tested there);
 * this measures the note for it and follows the store, the selection and the tools.
 */
export function useLasso(args: Args): { wiring: LassoWiring; pill: ReactNode } {
  const now = useRef(args);
  now.current = args;
  const [texts] = useState(createLassoTexts);
  const [shown] = useState(() => createSignal<LassoShown | null>(null));
  const [control] = useState(() =>
    createLassoControl({
      shown,
      // The store as the pen has it now (saving may wrap it anew).
      store: { get: () => now.current.store.get(), make: (c) => now.current.store.make(c), undo: () => now.current.store.undo(), redo: () => now.current.store.redo(), subscribe: (l) => now.current.store.subscribe(l) },
      now: () => now.current,
      newId: newAttemptId,
      announce,
      log: (code) => logCode(code),
      timers,
    }),
  );

  const closed = useMemo(
    () => (loop: readonly InkPoint[], surface: unknown, done: () => void) => {
      const a = now.current;
      const over = a.over.current;
      const measured = Promise.all([inkHitLines(surface, a.origins, a.blocks, over, a.margin), a.hooks ? placeTexts(texts.all(), surface, loop) : Promise.resolve([]), a.hooks ? windowOf(surface) : Promise.resolve(null)]).then(
        ([lines, placed, window]): Measured => ({ lines, placed, window }),
      );
      void control.closed(loop, measured, done);
    },
    [control, texts],
  );

  // A Delete hides her marks while it is applied: Undo brings them back on the screen, Redo takes them again.
  const { store } = args;
  useEffect(() => store.subscribe(control.stepped), [store, control]);
  // A selection someone else makes (a long press) lets go of the loop, so two pills never stack (review M2).
  const selection = args.hooks?.selection;
  useEffect(() => selection?.subscribe(control.selected), [selection, control]);
  // Another tool, Done or Back let go of the loop.
  const { open, tool } = args.mode;
  useEffect(() => {
    if (!open || tool !== 'lasso') control.letGo();
  }, [open, tool, control]);
  useEffect(() => control.dispose, [control]);

  const overlay = useMemo(() => <LassoLoop shown={shown} />, [shown]);
  const wiring = useMemo<LassoWiring>(() => ({ texts, started: control.started, closed, letGo: control.letGo, overlay }), [texts, control, closed, overlay]);
  return { wiring, pill: <LassoPillView shown={shown} onAction={control.act} /> };
}
