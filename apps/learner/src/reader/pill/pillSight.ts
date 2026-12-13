/** A selection this close under the top of the note's view is under the top bar's shadow. */
const UNDER_BAR = 8;

/** A stretch of the window, top to bottom. */
export interface Span {
  top: number;
  bottom: number;
}

/**
 * Whether any of the selected words can be seen. `view`: the pill's layer, which runs from the top of the note's view
 * to where the pill rests; `under`: how far the note's view runs on below that (the pill's clearance from the foot), so
 * words in the band under the pill still count. Not laid out yet: in sight.
 */
export const selectionInSight = (at: Span, view: Span | null, under: number): boolean => !view || (at.bottom > view.top + UNDER_BAR && at.top < view.bottom + under);
