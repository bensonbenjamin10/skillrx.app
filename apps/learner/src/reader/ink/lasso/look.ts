/** How the lasso's loop is drawn (boards PenLassoTablet, PenLassoStates): a thin dashed line in the reader's ink. */
export const LOOP_WIDTH = 1.5;
export const LOOP_DASH = [6, 5];
/** A loop that caught nothing stays this long, then goes (PenLassoStates, "A loop round nothing"). */
export const LOOP_FADE_MS = 1000;
/** The wash inside a loop that caught something: the reader's ink, faint. */
export const LOOP_WASH_OPACITY = 0.06;
/** Then it fades out over this long (PenLassoStates, "fades after a second"; review L6). */
export const LOOP_FADE_OUT_MS = 200;
