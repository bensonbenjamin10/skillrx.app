import type { HighlightStyle } from '@skillrx/contracts';
import type { Picked } from '../../rx/anchor';
import type { LocalChange } from '../pen/steps';
import type { CaughtMark } from './words';

/**
 * What one loop caught, and what the lasso's pill offers for it (R1-169; Decision Log D-78; boards PenLassoStates,
 * PenLassoTablet, PenLassoPhone, PenLassoPhoneMarks). Pure.
 *
 * - Her ink alone: Delete alone.
 * - Word marks (highlights, rings, underlines), with or without ink: Ask Rx and Make a card use the marked words;
 *   Delete removes everything caught, in one change (one Undo).
 * - Printed words, no marks and no ink: the words are selected and the selection pill comes (Ask Rx, Highlight, Save).
 * - Nothing: no pill; the loop fades.
 * What cannot work is left out, never greyed.
 */
export interface Caught {
  /** Her strokes over the words, mostly inside the loop. */
  strokes: readonly string[];
  /** Her word marks more than half inside it, in the note's order. */
  marks: readonly CaughtMark[];
  /** The printed words caught when nothing of hers was. */
  words: Picked | null;
}

export const NOTHING: Caught = { strokes: [], marks: [], words: null };

/**
 * "Turn into text" reads handwriting: it needs a handwriting vendor, and none is chosen yet (Benson to choose; LEDGER
 * R1-169). Until then it is left out of the pill, not greyed (D-78). Turning it on also needs ink that can be asked
 * about: today it would only ever be offered with ink, which is Delete alone.
 */
export const TURN_INTO_TEXT = false;
/**
 * "Make a card" from marked words: no route makes a card from a place in a note today (cards come from questions, a
 * finished note's pearls, mnemonics and traps, and a concept's peek). Left out until the core has one (LEDGER R1-169
 * names the route needed); `cardOf` says what it will send.
 */
export const MAKE_A_CARD = false;

export type LassoAction = 'ask' | 'card' | 'text' | 'delete';
export type LassoPill = { kind: 'none' } | { kind: 'selection'; picked: Picked } | { kind: 'actions'; actions: readonly LassoAction[] };

/** The pill for what the loop caught. */
export function pillFor(c: Caught, can = { card: MAKE_A_CARD, text: TURN_INTO_TEXT }): LassoPill {
  if (c.marks.length) return { kind: 'actions', actions: ['ask', ...(can.card ? (['card'] as const) : []), ...(can.text ? (['text'] as const) : []), 'delete'] };
  if (c.strokes.length) return { kind: 'actions', actions: ['delete'] };
  if (c.words) return { kind: 'selection', picked: c.words };
  return { kind: 'none' };
}

/** What Ask Rx is asked about: the first caught mark's place (Ask Rx takes one place; the app sends it, never words). */
export const askOf = (c: Caught): Picked | null => {
  const m = c.marks[0];
  return m ? { anchor: m.highlight.anchor, quote: m.quote } : null;
};

/** What Make a card will send once a route takes it: the note, the version on screen and each marked place. */
export const cardOf = (topic: string, version: number, c: Caught) => ({ topic, version, places: c.marks.map((m) => ({ highlight: m.highlight.id, anchor: m.highlight.anchor, quote: m.quote })) });

/** One change for Delete: the caught strokes erased and the caught marks hidden, so one Undo brings all back. */
export function deleteChange(id: string, topic: string, version: number, c: Caught): LocalChange | null {
  const erase = [...c.strokes];
  const hide = c.marks.map((m) => m.highlight.id);
  if (!erase.length && !hide.length) return null;
  return { id, step: 1, applied: true, body: { topic, version, step: 1, ...(erase.length ? { erase } : {}), ...(hide.length ? { hide } : {}) }, lines: [] };
}

const MARK_NOUN: Record<HighlightStyle, [string, string]> = { highlight: ['highlight', 'highlights'], circle: ['ring', 'rings'], underline: ['underline', 'underlines'] };
const count = (n: number, [one, many]: [string, string], a: boolean) => (n === 1 ? (a ? `a ${one}` : `1 ${one}`) : `${n} ${many}`);

/** What Delete says, with Undo (PenLassoStates, "After Delete"): "3 strokes and a ring deleted.", "2 marks deleted." */
export function deletedWords(c: Pick<Caught, 'strokes' | 'marks'>): string {
  const styles = new Set(c.marks.map((m) => m.highlight.style ?? 'highlight'));
  const noun: [string, string] = styles.size === 1 ? MARK_NOUN[[...styles][0]!] : ['mark', 'marks'];
  const s = c.strokes.length;
  const m = c.marks.length;
  const parts = s && m ? `${count(s, ['stroke', 'strokes'], false)} and ${count(m, noun, true)}` : s ? count(s, ['stroke', 'strokes'], false) : count(m, noun, false);
  return `${parts} deleted.`;
}

/** What the lasso's pill is named for a screen reader (PenLassoStates). */
export const LASSO_PILL_NAME = 'Circled on the note';
export const LASSO_COPY: Record<LassoAction, { word: string; name: string }> = {
  ask: { word: 'Ask Rx', name: 'Ask Rx' },
  card: { word: 'Make a card', name: 'Make a card' },
  text: { word: 'Turn into text', name: 'Turn into text' },
  delete: { word: 'Delete', name: 'Delete' },
};

/** Each action's width with its words at 100% type, and as an icon (44 + the gaps); the pill's own padding. */
const WORDS_PX: Record<LassoAction, number> = { ask: 104, card: 136, text: 140, delete: 96 };
const ICON_PX = 48;
const PILL_PAD = 8;
/** The pill keeps 16 px clear of the slot's edges (PenLassoStates: "the window minus 32"). */
export const LASSO_EDGE = 16;

/**
 * Which actions keep their words in a slot `slot` px wide at the system type scale `fontScale` (PenLassoStates):
 * all where they fit; then Delete is its icon (a 360 px phone), then Make a card, then Turn into text (320 px or large
 * type). Ask Rx always keeps its words. Delete alone always keeps them.
 */
export function lassoWords(actions: readonly LassoAction[], slot: number, fontScale: number): ReadonlySet<LassoAction> {
  const room = slot - 2 * LASSO_EDGE;
  const words = new Set(actions);
  if (actions.length === 1) return words;
  const width = () => PILL_PAD + actions.reduce((n, a) => n + (words.has(a) ? WORDS_PX[a] * fontScale : ICON_PX), 0);
  for (const a of ['delete', 'card', 'text'] as const) {
    if (width() <= room) break;
    words.delete(a);
  }
  return words;
}
