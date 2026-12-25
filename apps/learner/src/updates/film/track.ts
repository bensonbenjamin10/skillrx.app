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

/** A layer's whole way through its scene, worked out before it plays, so that the browser or the native driver plays it alone. */
export interface Track {
  /** 0 to 1 of the scene's time, rising. */
  at: number[];
  poses: Pose[];
}

const ENTER_SECS = 0.55;
/** A sample this often is smooth to the eye; the player fills in between. */
const SAMPLE = 0.05;
const LEAST = 0.001;
const EVERY = { beat: 0.85, float: 3.2, sway: 2.4, spin: 5, blink: 1.2, drip: 1, bubble: 2.6, stream: 2.8 } as const;
const FAR = { drip: 70, bubble: 60, stream: 240 } as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (v: number) => 1 - (1 - clamp(v)) ** 3;
const both = (v: number) => (clamp(v) < 0.5 ? 4 * clamp(v) ** 3 : 1 - (-2 * clamp(v) + 2) ** 3 / 2);
/** Past its size and back, once. */
const spring = (v: number) => 1 + 2.6 * (clamp(v) - 1) ** 3 + 1.6 * (clamp(v) - 1) ** 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const passes = (l: FilmLayer): boolean => l.loop === 'drip' || l.loop === 'bubble' || l.loop === 'stream';
const roundOf = (l: FilmLayer): number => l.every ?? (l.loop ? EVERY[l.loop] : 1);

/** Whether anything about a layer changes in its scene. */
export const moves = (l: FilmLayer): boolean => Boolean(l.enter || l.loop || l.then || l.after);

/** Where a layer is `t` seconds in. `still`: come in and changed, with nothing going round (the doctor asked for less motion). */
export function poseAt(l: FilmLayer, t: number, still = false): Pose {
  const p: Pose = { x: 0, y: 0, sx: 1, sy: 1, turn: 0, show: l.show ?? 1 };
  const since = still ? Infinity : t - (l.after ?? 0);
  if (since < 0) p.show = 0;
  else if (l.enter) {
    const k = since / ENTER_SECS;
    const e = out(k);
    if (l.enter === 'pop') p.sx = p.sy = Math.max(LEAST, spring(k));
    else if (l.enter === 'stretch') p.sx = Math.max(LEAST, e);
    else if (l.enter === 'raise') p.sy = Math.max(LEAST, e);
    else p.show *= e;
    if (l.enter === 'up') p.y = 44 * (1 - e);
    if (l.enter === 'down') p.y = -44 * (1 - e);
    if (l.enter === 'left') p.x = -70 * (1 - e);
    if (l.enter === 'right') p.x = 70 * (1 - e);
  }
  if (l.then && t >= l.then.after) {
    const c = l.then;
    const k = still ? 1 : both((t - c.after) / (c.secs ?? 0.8));
    p.x += (c.dx ?? 0) * k;
    p.y += (c.dy ?? 0) * k;
    p.turn += (c.turn ?? 0) * k;
    p.sx *= mix(1, c.grow ?? 1, k);
    p.sy *= mix(1, c.grow ?? 1, k);
    if (c.show !== undefined) p.show = since < 0 ? 0 : mix(p.show, c.show, k);
  }
  if (!l.loop || since < 0 || still) return p;
  const round = since / roundOf(l);
  const f = round % 1;
  if (l.loop === 'beat') {
    const bump = f < 0.16 ? Math.sin((f / 0.16) * Math.PI) : f > 0.22 && f < 0.4 ? 0.5 * Math.sin(((f - 0.22) / 0.18) * Math.PI) : 0;
    p.sx *= 1 + 0.13 * bump;
    p.sy *= 1 + 0.13 * bump;
  } else if (l.loop === 'float') p.y -= 7 * Math.sin(round * 2 * Math.PI);
  else if (l.loop === 'sway') p.turn += 4.5 * Math.sin(round * 2 * Math.PI);
  else if (l.loop === 'spin') p.turn += 360 * round;
  else if (l.loop === 'blink') p.show *= 0.62 + 0.38 * Math.cos(round * 2 * Math.PI);
  else {
    const far = l.far ?? FAR[l.loop];
    if (l.loop === 'drip') p.y += far * f * f;
    if (l.loop === 'bubble') p.y -= far * f;
    if (l.loop === 'stream') p.x += far * f;
    p.show *= Math.min(1, f / 0.12, (1 - f) / 0.12);
  }
  return p;
}

const keys = ['x', 'y', 'sx', 'sy', 'turn', 'show'] as const;
/** The middle one of three is where the line between its neighbours passes anyway. */
const onLine = (a: Pose, b: Pose, c: Pose, k: number): boolean => keys.every((n) => Math.abs(mix(a[n], c[n], k) - b[n]) < (n === 'x' || n === 'y' || n === 'turn' ? 0.02 : 0.0004));

/** A layer's way through a scene of `secs` seconds. */
export function trackOf(l: FilmLayer, secs: number): Track {
  const times = new Set<number>([0, secs]);
  for (let t = SAMPLE; t < secs; t += SAMPLE) times.add(t);
  const start = l.after ?? 0;
  // It comes in, and a passing thing starts again, between two samples: just before and just after are both kept, so nothing sweeps back.
  const cuts = [start, ...(l.then ? [l.then.after] : [])];
  if (passes(l)) for (let t = start + roundOf(l); t < secs; t += roundOf(l)) cuts.push(t);
  for (const c of cuts) for (const t of [c - 0.0005, c + 0.0005]) if (t > 0 && t < secs) times.add(t);
  const all = [...times].sort((a, b) => a - b).map((t) => ({ t, p: poseAt(l, t) }));
  const kept = [all[0]!];
  for (let i = 1; i < all.length - 1; i++) {
    const [a, b, c] = [kept.at(-1)!, all[i]!, all[i + 1]!];
    if (!onLine(a.p, b.p, c.p, (b.t - a.t) / (c.t - a.t))) kept.push(b);
  }
  kept.push(all.at(-1)!);
  return { at: kept.map((k) => k.t / secs), poses: kept.map((k) => k.p) };
}

/** A track that never changes, for a scene shown still. */
export const stillTrack = (l: FilmLayer, secs: number): Track => {
  const p = poseAt(l, secs, true);
  return { at: [0, 1], poses: [p, p] };
};

/** Layers next to each other that never move are one drawing: fewer things for the phone to hold. */
export function groupsOf(layers: readonly FilmLayer[]): FilmLayer[][] {
  const groups: FilmLayer[][] = [];
  for (const l of layers) {
    const last = groups.at(-1);
    if (last && !moves(l) && !l.clip && !moves(last[0]!) && !last[0]!.clip) last.push(l);
    else groups.push([l]);
  }
  return groups;
}
