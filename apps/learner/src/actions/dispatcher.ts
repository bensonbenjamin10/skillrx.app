import { ACTIONS, ActionOrigin, RX_AUTO_STEP_MS, RX_AUTO_STEPS_MAX, type Action, type ActionEvent, type ActionRefusal, type ReaderHighlight, type ReaderOpen, type RxAnchor } from '@skillrx/contracts';
import type { ReaderSurface } from './surface';

/** The most events kept for one open note. The oldest go first, but never one whose mark is still on the overlay. */
const EVENTS_MAX = 200;

export interface Dispatcher {
  /** Why this action would be refused now, without running it; null when it would run. */
  check(action: Action, origin: ActionOrigin): ActionRefusal | null;
  /** Runs an action for the doctor or for Rx, by the same path (ADR-0009 §2), and records what happened. */
  dispatch(action: Action, origin: ActionOrigin): ActionEvent;
  /** Reverses a done action (the last one, or the one named) by its inverse. Null when there is none to reverse. */
  undo(id?: string): ActionEvent | null;
  /** A new teaching by Rx begins in this turn (a walk through its marks): its own steps are counted from here (ADR-0009 §3). */
  teach(turn: string): void;
  /** This note's events, oldest first. */
  events(): readonly ActionEvent[];
}

interface Deps {
  surface: ReaderSurface;
  now: () => number;
  newId: () => string;
}

/**
 * The one way anything acts on the reader. It validates the input against the contract, checks that the doctor (and so
 * Rx) may do it here, runs the handler on the surface, records the event and keeps the inverse for undo. Rx can do
 * only what the doctor could, and visibly: its marks go on the overlay, never into the doctor's own highlights, and
 * when it moves the screen by itself it does so no faster than the contract allows.
 */
export function createDispatcher({ surface, now, newId }: Deps): Dispatcher {
  const events: ActionEvent[] = [];
  const inverses = new Map<string, () => void>();
  /** Rx's own moves of the screen in the turn's teaching now under way: how many, and when the last was. */
  const moved = new Map<string, { count: number; at: number }>();

  const placed = (anchor: RxAnchor): ActionRefusal | null => {
    const found = surface.find({ block: anchor.block, ...(anchor.part ? { part: anchor.part } : {}), ...(anchor.cell === undefined ? {} : { cell: anchor.cell }) });
    return found === 'absent' ? 'ACTION_REFUSED_ANCHOR' : found === 'pastLimit' ? 'ACTION_REFUSED_ACCESS' : null;
  };
  const elsewhere = (input: ReaderOpen): boolean => !!input.topic && input.topic !== surface.topic();

  const check = (action: Action, origin: ActionOrigin): ActionRefusal | null => {
    const def = ACTIONS[action.name as keyof typeof ACTIONS] as (typeof ACTIONS)[keyof typeof ACTIONS] | undefined;
    if (!def || !def.input.safeParse(action.input).success || !ActionOrigin.safeParse(origin).success) return 'ACTION_REFUSED_INPUT';
    // A mark by the doctor is their own highlight, which its own route will write; until then only Rx's overlay exists.
    if (def.class === 'mark' && origin.by === 'doctor') return 'ACTION_UNAVAILABLE';
    if (action.name === 'reader.open' && elsewhere(action.input)) return null;
    const refused = placed(action.input.anchor);
    if (refused) return refused;
    if (def.class === 'view' && origin.by === 'rx' && origin.auto) {
      const m = moved.get(origin.turn);
      if (m && (m.count >= RX_AUTO_STEPS_MAX || now() - m.at < RX_AUTO_STEP_MS)) return 'ACTION_RATE_LIMITED';
    }
    return null;
  };

  /** Each handler does its work on the surface and returns its inverse. */
  const open = (input: ReaderOpen): (() => void) => {
    if (elsewhere(input)) return surface.openNote(input.topic!, input.anchor.block);
    const from = surface.place();
    surface.scrollTo(input.anchor);
    return () => void (from && surface.scrollTo(from));
  };
  const highlight = (input: ReaderHighlight, id: string): (() => void) => {
    surface.drawMark({ id, anchor: input.anchor, n: input.n ?? null, label: input.label ?? null });
    return () => surface.clearMark(id);
  };

  const record = (e: ActionEvent): ActionEvent => {
    events.push(e);
    if (events.length > EVENTS_MAX) {
      // A mark still drawn keeps its event, and with it the way to take the mark off again.
      const old = events.findIndex((o) => !(o.action === 'reader.highlight' && inverses.has(o.id)));
      inverses.delete(events.splice(Math.max(0, old), 1)[0]!.id);
    }
    return e;
  };

  return {
    check,
    dispatch(action, origin) {
      const id = newId();
      const at = new Date(now()).toISOString();
      const def = ACTIONS[action.name as keyof typeof ACTIONS] as (typeof ACTIONS)[keyof typeof ACTIONS] | undefined;
      const code = check(action, origin);
      const head = { id, action: action.name, version: def?.version ?? 1, origin, at };
      if (code) return record({ ...head, anchor: code === 'ACTION_REFUSED_INPUT' ? null : action.input.anchor, result: 'refused', code });
      inverses.set(id, action.name === 'reader.open' ? open(action.input) : highlight(action.input, id));
      if (def!.class === 'view' && origin.by === 'rx' && origin.auto) moved.set(origin.turn, { count: (moved.get(origin.turn)?.count ?? 0) + 1, at: now() });
      return record({ ...head, anchor: action.input.anchor, result: 'done', code: null });
    },
    undo(id) {
      const i = id ? events.findIndex((e) => e.id === id) : events.findLastIndex((e) => e.result === 'done' && inverses.has(e.id));
      const e = events[i];
      const inverse = e ? inverses.get(e.id) : undefined;
      if (!e || e.result !== 'done' || !inverse) return null;
      inverses.delete(e.id);
      inverse();
      return (events[i] = { ...e, result: 'undone' });
    },
    teach: (turn) => void moved.delete(turn),
    events: () => events,
  };
}
