/**
 * The reader's bar that steps away while she reads (ADR-0035 §4). Its heights and its one rule, without a screen: down
 * the note it goes, a short scroll up brings it back. The thin section line under it is never away.
 */

/** The section line under the bar: the one thing that stays while she reads down. */
export const READER_LINE = 3;

/** How far she scrolls one way, without turning back, before the bar goes or returns. */
export const BAR_TURN = 12;

/**
 * The bar's height, without the section line: a phone's two lines (the title, the time) in 48; one line in 56 on a tablet
 * and the web. Larger text makes it taller, so neither line is cut. Pure: nothing has to be measured before the note is
 * placed under it.
 */
export function readerBarHeight(phone: boolean, fontScale = 1): number {
  const scale = Math.max(1, fontScale);
  return phone ? Math.max(44, Math.ceil(38 * scale)) + 4 : Math.max(56, Math.ceil(21 * scale) + 12);
}

export interface BarState {
  hidden: boolean;
  /** Where she last turned: the lowest point of a scroll up, the highest of a scroll down. */
  turn: number;
}

export const BAR_SHOWN: BarState = { hidden: false, turn: 0 };

/**
 * The bar after a scroll to `y`. `max`: the furthest the note scrolls (a bounce past its foot is not a scroll up). `own`:
 * the reader itself moved the note (her place put back): the bar stays as it is. Near the top it is always there, so no
 * empty strip stands over the title. Pure; the same object when nothing changed but the turn it already had.
 */
export function barAfter(was: BarState, at: { y: number; max: number; own: boolean; height: number }): BarState {
  const y = Math.max(0, Math.min(at.y, Math.max(0, at.max)));
  if (y < at.height) return was.hidden || was.turn !== y ? { hidden: false, turn: y } : was;
  if (at.own) return { hidden: was.hidden, turn: y };
  if (was.hidden) {
    const turn = Math.max(was.turn, y);
    return turn - y >= BAR_TURN ? { hidden: false, turn: y } : { hidden: true, turn };
  }
  const turn = Math.min(was.turn, y);
  return y - turn >= BAR_TURN ? { hidden: true, turn: y } : { hidden: false, turn };
}
