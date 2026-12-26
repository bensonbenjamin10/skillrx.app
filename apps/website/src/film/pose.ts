import type { FilmLayer } from '@skillrx/contracts';

/** Where a layer is at a moment of its scene: moved (in the drawing's units), grown, turned (degrees), and how strongly it shows. */
export interface Pose {
  x: number;
  y: number;
  sx: number;
  sy: number;
  turn: number;
  show: number;
}

const ENTER_SECS = 0.55;
const LEAST = 0.001;
const EVERY = { beat: 0.85, float: 3.2, sway: 2.4, spin: 5, blink: 1.2, drip: 1, bubble: 2.6, stream: 2.8 } as const;
const FAR = { drip: 70, bubble: 60, stream: 240 } as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;
const easeBoth = (v: number) => (clamp(v) < 0.5 ? 4 * clamp(v) ** 3 : 1 - (-2 * clamp(v) + 2) ** 3 / 2);
const spring = (v: number) => 1 + 2.6 * (clamp(v) - 1) ** 3 + 1.6 * (clamp(v) - 1) ** 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** How a layer comes in, `since` seconds after it begins to. */
function enter(p: Pose, l: FilmLayer, since: number) {
  const e = easeOut(since / ENTER_SECS);
  if (l.enter === 'pop') p.sx = p.sy = Math.max(LEAST, spring(since / ENTER_SECS));
  else if (l.enter === 'stretch') p.sx = Math.max(LEAST, e);
  else if (l.enter === 'raise') p.sy = Math.max(LEAST, e);
  else p.show *= e;
  if (l.enter === 'up') p.y = 44 * (1 - e);
  if (l.enter === 'down') p.y = -44 * (1 - e);
  if (l.enter === 'left') p.x = -70 * (1 - e);
  if (l.enter === 'right') p.x = 70 * (1 - e);
}

/** The one change a layer makes later in its scene, `k` of the way through. */
function change(p: Pose, c: NonNullable<FilmLayer['then']>, k: number, came: boolean) {
  p.x += (c.dx ?? 0) * k;
  p.y += (c.dy ?? 0) * k;
  p.turn += (c.turn ?? 0) * k;
  p.sx *= mix(1, c.grow ?? 1, k);
  p.sy *= mix(1, c.grow ?? 1, k);
  if (c.show !== undefined) p.show = came ? mix(p.show, c.show, k) : 0;
}

/** What goes round for as long as the scene lasts. */
function loop(p: Pose, l: FilmLayer, kind: NonNullable<FilmLayer['loop']>, since: number) {
  const round = since / (l.every ?? EVERY[kind]);
  const f = round % 1;
  const wave = Math.sin(round * 2 * Math.PI);
  if (kind === 'beat') {
    const bump = f < 0.16 ? Math.sin((f / 0.16) * Math.PI) : f > 0.22 && f < 0.4 ? 0.5 * Math.sin(((f - 0.22) / 0.18) * Math.PI) : 0;
    p.sx *= 1 + 0.13 * bump;
    p.sy *= 1 + 0.13 * bump;
  } else if (kind === 'float') p.y -= 7 * wave;
  else if (kind === 'sway') p.turn += 4.5 * wave;
  else if (kind === 'spin') p.turn += 360 * round;
  else if (kind === 'blink') p.show *= 0.62 + 0.38 * Math.cos(round * 2 * Math.PI);
  else {
    const far = l.far ?? FAR[kind];
    if (kind === 'drip') p.y += far * f * f;
    if (kind === 'bubble') p.y -= far * f;
    if (kind === 'stream') p.x += far * f;
    p.show *= Math.min(1, f / 0.12, (1 - f) / 0.12);
  }
}

/**
 * Where a film's layer is `t` seconds into its scene: the app's own rules (apps/learner/src/updates/film/track.ts; a test
 * holds the two together). `still`: come in and changed, with nothing going round, for a visitor who asked for less motion.
 */
export function poseAt(l: FilmLayer, t: number, still = false): Pose {
  const p: Pose = { x: 0, y: 0, sx: 1, sy: 1, turn: 0, show: l.show ?? 1 };
  const since = still ? Infinity : t - (l.after ?? 0);
  if (since < 0) p.show = 0;
  else if (l.enter) enter(p, l, since);
  if (l.then && (still || t >= l.then.after)) change(p, l.then, still ? 1 : easeBoth((t - l.then.after) / (l.then.secs ?? 0.8)), since >= 0);
  if (l.loop && since >= 0 && !still) loop(p, l, l.loop, since);
  return p;
}

/** Seconds a number takes to count up as its layer comes in. */
const COUNT_SECS = 1.2;
const NUMBER = /\d+(?:,\d{3})*(?:\.\d+)?/;

/** "250 mL" at `t` seconds of its scene: "120 mL" on its way. Its decimals and commas stay. */
export function countAt(say: string, after: number, t: number): string {
  const k = easeOut((t - after) / COUNT_SECS);
  if (k >= 1) return say;
  return say.replace(NUMBER, (n) => {
    const digits = n.split('.')[1]?.length ?? 0;
    const v = Number(n.replace(/,/g, '')) * k;
    return n.includes(',') ? v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : v.toFixed(digits);
  });
}
