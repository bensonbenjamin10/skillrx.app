/**
 * Where everything in the opening's scene is at each moment (ADR-0042), as one clock that runs from 0 to the number of
 * pages and starts again. In each unit the page in front is read (its lines marked, its figure drawn, its tick set),
 * then the next one takes its place. Pure, so the phone's native driver and the browser's own animations are given the
 * same moves ahead of time and neither waits on our code for a frame.
 */
export const PAGE_COUNT = 4;
/** One page at the scene's own pace, in ms. */
export const PAGE_MS = 5300;
/** The part of a unit a page is read in, and when the next one starts to come. */
const READ = 0.62;
export const MOVE_FROM = 0.74;
/** What a doctor who asked for less motion sees: a page just read, still in front. */
export const STILL_AT = 0.68;
/** Just before a unit turns: a page that leaves on the left comes back on the right, unseen. */
const TURN = 1 - 1e-4;

export interface Moves {
  x?: number;
  y?: number;
  scale?: number;
  scaleX?: number;
  rotate?: number;
  opacity?: number;
  /** Which page lies over which (the browser's; a phone is told by the clock). */
  z?: number;
}
export type Track = (clock: number) => Moves;

const clamp = (v: number): number => Math.max(0, Math.min(1, v));
export const easeOut = (v: number): number => 1 - (1 - clamp(v)) ** 3;
const pop = (v: number): number => {
  const k = clamp(v);
  return k === 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
};

/** The page in front, moving on to the next as its unit ends. */
const front = (clock: number): number => {
  const base = Math.floor(clock);
  const m = clamp((clock - base - MOVE_FROM) / (TURN - MOVE_FROM));
  return base + m * m * (3 - 2 * m);
};

/** How far page `i` is from the front: 0 in front, 1 waiting on the right, -1 read on the left, up to 2 (out of sight). */
export function offsetOf(i: number, clock: number): number {
  const o = i - front(clock);
  const wrapped = ((((o + 2) % PAGE_COUNT) + PAGE_COUNT) % PAGE_COUNT) - 2;
  return wrapped;
}

/** How much of page `i` has been read, 0 to 1: read in its own unit, and still read while it lies on the left. */
export function readOf(i: number, clock: number): number {
  const base = Math.floor(clock) % PAGE_COUNT;
  if (base === i) return clamp((clock - Math.floor(clock)) / READ);
  return base === (i + 1) % PAGE_COUNT ? 1 : 0;
}

/** Where page `i` is. `width`: the page in front, in points; `drawn`: the width it is drawn at before it is scaled. */
export const pageTrack = (i: number, width: number, drawn: number): Track => (clock) => {
  const o = offsetOf(i, clock);
  const a = Math.abs(o);
  const near = Math.max(0, 1 - a);
  return {
    x: Math.sign(o) * (Math.min(a, 1) * 0.7 + Math.max(0, a - 1) * 0.26) * width,
    y: a * width * 0.085,
    rotate: o * 0.07,
    scale: (width / drawn) * (0.8 + 0.2 * near),
    opacity: a <= 1.4 ? 1 : clamp((2 - a) / 0.5),
    z: a < 0.5 ? 3 : a < 1.5 ? 2 : 1,
  };
};

/** The shade over a page that is not in front. */
export const shadeTrack = (i: number): Track => (clock) => ({ opacity: Math.min(1, Math.abs(offsetOf(i, clock))) });
/** The highlighter over key line `line` (0 to 2), growing from its left. */
export const markTrack = (i: number, line: number): Track => (clock) => ({ scaleX: clamp((readOf(i, clock) - 0.12) * 3.4 - line) });
/** What covers a figure still being drawn, leaving to the right. */
export const coverTrack = (i: number, width: number): Track => (clock) => ({ x: clamp(readOf(i, clock) * 1.7) * width });
/** One bar of the chart, growing to `share` of its line. */
export const barTrack = (i: number, share: number): Track => (clock) => ({ scaleX: share * easeOut(readOf(i, clock) * 1.7) });
/** The tick at the foot of a page that has been read, and the row it is in. */
export const tickTrack = (i: number): Track => (clock) => ({ scale: pop((readOf(i, clock) - 0.7) * 5) });
export const doneTrack = (i: number): Track => (clock) => ({ opacity: clamp((readOf(i, clock) - 0.7) * 8) });

/** The moments the moves are told at: close together where something speeds up or slows down, straight lines between. */
export const KNOTS: readonly number[] = (() => {
  const unit = [0];
  for (let k = 1; k <= 25; k++) unit.push((READ * k) / 25);
  for (let k = 0; k <= 12; k++) unit.push(MOVE_FROM + ((TURN - MOVE_FROM) * k) / 12);
  const all: number[] = [];
  for (let base = 0; base < PAGE_COUNT; base++) for (const u of unit) all.push(base + u);
  return [...all, PAGE_COUNT];
})();

/** The track at every knot. The last is the first again, so the clock starts over unseen. */
export const movesAt = (track: Track): Moves[] => KNOTS.map((k) => track(k === PAGE_COUNT ? 0 : k));
