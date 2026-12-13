import { RX_AUTO_STEPS_MAX, type Action, type ActionOrigin, type RxAnchor, type RxMark } from '@skillrx/contracts';

/**
 * "Show me" (boards Rx2ShowPhone, Rx2ShowTablet, Rx2States2; ADR-0009): Rx's marks of one answer on the note, and the
 * walk through them one step at a time. Rx suggests and the doctor taps Next step; Rx steps by itself only while "Let
 * Rx move the screen" is on, and a tap on the note pauses it. Pure: `useShowMe` keeps it and acts through the dispatcher.
 */
/** The element id of Rx's strip under the note (and of the bar that takes its place on a phone): the web's keyboard is put there. */
export const RX_STRIP_ID = 'rx-strip';

export interface Show {
  /** The ask whose answer these marks are from. */
  turn: string;
  /** The marks drawn in the note, in the order of their numbers. Never empty. */
  marks: readonly RxMark[];
  /** The step Rx is on (an index into `marks`); null while the marks are only shown and the walk has not started. */
  step: number | null;
  /** "Let Rx move the screen" is on. */
  moving: boolean;
  paused: boolean;
  /** The steps Rx has taken by itself in this walk. */
  moved: number;
  /** Rx took the step it is on by itself (the timer), not on the doctor's tap. */
  auto: boolean;
}

export const shown = (turn: string, marks: readonly RxMark[], moving: boolean): Show => ({ turn, marks: [...marks].sort((a, b) => a.n - b.n), step: null, moving, paused: false, moved: 0, auto: false });

/**
 * The walk at the mark numbered `n` (the first when it is not one of these): "Show me", or a tapped number. From no
 * walk, a new one begins, and Rx's own steps are counted from here.
 */
export function at(s: Show, n?: number): Show {
  const i = n === undefined ? 0 : s.marks.findIndex((m) => m.n === n);
  return { ...s, step: Math.max(0, i), paused: false, auto: false, moved: s.step === null ? 0 : s.moved };
}

const last = (s: Show): boolean => s.step !== null && s.step >= s.marks.length - 1;

/** The next step; `byRx`: Rx took it by itself. The last step stays the last. */
export const next = (s: Show, byRx = false): Show => (s.step === null || last(s) ? s : { ...s, step: s.step + 1, moved: s.moved + (byRx ? 1 : 0), auto: byRx });
/**
 * The step before; from the first, back to all the marks shown and no walk. While Rx moves the screen, going back is
 * the doctor taking over, as a tap on the note is: Rx waits there (or it would step forward again a moment later).
 */
export const back = (s: Show): Show => (s.step === null ? s : s.step === 0 ? { ...s, step: null, paused: false, auto: false } : { ...s, step: s.step - 1, auto: false, paused: s.moving });
export const setMoving = (s: Show, moving: boolean): Show => ({ ...s, moving, paused: false });
/** A tap on the note, or Pause: Rx waits. Only a walk Rx is moving can be paused. */
export const pause = (s: Show): Show => (s.moving && s.step !== null && !last(s) ? { ...s, paused: true } : s);
/** Rx's own step could not be shown (the dispatcher refused it): it waits rather than walk on unseen. */
export const held = (s: Show): Show => (s.moving && s.step !== null ? { ...s, paused: true } : s);
export const resume = (s: Show): Show => ({ ...s, paused: false });

/** Rx takes the next step by itself now: the switch is on, nothing paused it, there is a next step, and it has not moved too often. */
export const stepsItself = (s: Show): boolean => s.moving && !s.paused && s.step !== null && !last(s) && s.moved < RX_AUTO_STEPS_MAX;

/** The number of the mark that is lit: the step Rx is on; null while every mark is (no walk). */
export const litOf = (s: Show | null): number | null => (s && s.step !== null ? s.marks[s.step]!.n : null);
export const markAt = (s: Show): RxMark | null => (s.step === null ? null : s.marks[s.step]!);

export interface StripView {
  /** The quiet top line: "Rx is showing you · 2 of 3", "Paused · 2 of 3", or "Rx is showing you" before the walk. */
  line: string;
  /** The step's own words, or how many places are marked. */
  text: string;
  walking: boolean;
  /** The left button of the pair: back (to the answer, or a step), or Pause and Resume while Rx moves the screen. */
  left: 'back' | 'pause' | 'resume';
  right: 'next' | 'done';
  /** "Let Rx move the screen" is offered: there is more than one step. */
  canMove: boolean;
}

/** What the strip says and offers for a show, the same at every size. */
export function stripOf(s: Show): StripView {
  const n = s.marks.length;
  const canMove = n > 1;
  if (s.step === null) return { line: 'Rx is showing you', text: `${n} ${n === 1 ? 'place' : 'places'} from this answer`, walking: false, left: 'back', right: 'next', canMove };
  const end = last(s);
  const waits = s.moving && s.paused && !end;
  return {
    line: `${waits ? 'Paused' : 'Rx is showing you'} · ${s.step + 1} of ${n}`,
    text: s.marks[s.step]!.label,
    walking: true,
    left: !s.moving || end ? 'back' : s.paused ? 'resume' : 'pause',
    right: end ? 'done' : 'next',
    canMove,
  };
}

/** A mark's place as an action names it. */
export const anchorOf = (m: RxMark): RxAnchor => ({ block: m.block, ...(m.part ? { part: m.part } : {}), ...(m.cell === null ? {} : { cell: m.cell }), ...(m.range && m.range[1] > m.range[0] ? { range: m.range } : {}) });
/** Rx draws a mark on the overlay (`reader.highlight`), and shows the doctor where it is (`reader.open`). */
export const highlightOf = (m: RxMark): Action => ({ name: 'reader.highlight', input: { anchor: anchorOf(m), n: m.n, label: m.label.slice(0, 200) } });
export const openOf = (m: RxMark): Action => ({ name: 'reader.open', input: { anchor: anchorOf(m) } });
/** Rx in the turn `turn`; `auto`: by itself, not on the doctor's tap. */
export const byRx = (turn: string, auto = false): ActionOrigin => ({ by: 'rx', turn, ...(auto ? { auto: true } : {}) });
