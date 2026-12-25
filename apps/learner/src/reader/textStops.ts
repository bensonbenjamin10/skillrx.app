/**
 * The Aa sheet's text size (board ReaderPhoneAa): five stops, the middle one the note's own sizes. A stop multiplies the
 * sizes of the note's words, over whatever text size the device is set to.
 */
export const TEXT_STOPS = [0.88, 0.94, 1, 1.12, 1.25] as const;
export const MIDDLE_STOP = 2;

/** A stored stop, or the middle one for anything else. */
export function validStop(raw: string | null): number {
  const n = raw === null || raw === '' ? NaN : Number(raw);
  return Number.isInteger(n) && n >= 0 && n < TEXT_STOPS.length ? n : MIDDLE_STOP;
}
