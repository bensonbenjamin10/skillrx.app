/**
 * The shell's movements (premium pass SH3): what moves, for how long, and what a doctor who asked for less motion sees
 * instead. Pure, so the rules are tested without a renderer.
 */
export const MOTION = {
  /** A progress bar filling from where it was. */
  fill: 400,
  /** A day joining the week: one pulse. */
  pulse: 600,
  /** The tick drawing itself in the day that joined. */
  tick: 240,
} as const;

/**
 * How long a bar takes to move from `from` to `to` (percent): never from zero on arrival (a first value is simply
 * there), never when nothing changed, and at once for reduced motion.
 */
export function fillDuration(from: number | null, to: number, still: boolean): number {
  if (from === null || from === to || still) return 0;
  return MOTION.fill;
}

/**
 * Whether today's dot should pulse: only when today turned from not read to read while the doctor could see the week
 * (she came back to Today after reading), never on arrival, and never with reduced motion.
 */
export function joinsWeek(wasActive: boolean | null, isActive: boolean, still: boolean): boolean {
  return wasActive === false && isActive && !still;
}
