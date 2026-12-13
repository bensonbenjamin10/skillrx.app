import { addDays } from '@skillrx/contracts';
import type { FirstChoice } from '../first';
import { plan, type Finished, type MapTopic, type Plan, type PlanInput } from '../planner';

/**
 * Generated doctors, for tests only: a doctor is walked through the days of a plan, each day reading as their kind
 * reads, against the planner. Fixed cases missed every real fault of the count of topics behind (PR 67); these found
 * them. The set-days tests and the equivalence test share them.
 */

export const rng = (seed: number) => (): number => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
export const START = '2026-01-01';
export const dateOf = (day: number): string => addDays(START, day);
export const moment = (date: string, hour: number): number => Date.parse(`${date}T00:00:00Z`) + hour * 3_600_000;

/**
 * A long run of generated doctors never waits on anything, and a test that never waits holds its worker: the runner
 * cannot hear from it, and past a minute it fails the whole run though every test passed (CI, PR 76). So each doctor
 * ends with this pause, and such a test carries its own time limit.
 */
export const breathe = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
export const LONG_RUN = 60_000;

/** A note of `minutes`, published on `liveOn` at `hour` (by default long before the plan). */
export const note = (slug: string, chapter: number, highYield: boolean, minutes: number, liveOn = '2025-12-20', hour = 6): MapTopic => ({
  slug,
  title: slug,
  chapter: { number: chapter, title: `Chapter ${chapter}` },
  order: 1,
  highYield,
  segments: [{ segment: 'resident', minutes }],
  sections: [],
  checks: 0,
  liveOn,
  liveAt: moment(liveOn, hour),
});

/** What the doctor's settings were on each day of the plan: the minutes of set days, and what they chose first. */
export interface Settings {
  setOn: (day: number) => ReadonlyMap<string, number>;
  firstsOn: (day: number) => readonly FirstChoice[];
}
export const NONE: Settings = { setOn: () => new Map(), firstsOn: () => [] };

/**
 * How a doctor reads. `strict`: all that Today offers, at each look; a note longer than the day gets the day's
 * minutes and is finished on the day they reach it; nothing on a day off. `clock`: exactly the day's minutes at the
 * notes' own speed, a half-read note carried over; nothing on a day off. `skip`: misses days, reads none to four
 * topics on the others (days off too).
 */
export type Kind = 'strict' | 'clock' | 'skip';

export interface Walk {
  /** The count of topics behind, each morning. */
  mornings: number[];
  /** `behindAt` as the planner gave it each morning. */
  laid: number[][];
  /** The days on which something was finished. */
  readDays: Set<number>;
  finished: Finished[];
  /** Each plan the doctor was shown, with its input (for a test that compares planners). */
  shown: Array<{ day: number; hour: number; input: PlanInput; plan: Plan }>;
}

export interface WalkOptions {
  /** The hours of the day the doctor looks at Today. */
  looks?: (day: number) => number[];
  /** The seconds a sitting over a note of `minutes` took; null: not timed. */
  seconds?: (minutes: number) => number | null;
  r?: () => number;
  /** Keep every plan shown (memory: only for short walks). */
  keep?: boolean;
}

export function walk(notes: readonly MapTopic[], dailyMinutes: number, days: number, settings: Settings, kind: Kind, o: WalkOptions = {}): Walk {
  const r = o.r ?? rng(1);
  const looks = o.looks ?? (() => [8]);
  const seconds = o.seconds ?? (() => null);
  const finished: Finished[] = [];
  const out: Walk = { mornings: [], laid: [], readDays: new Set(), finished, shown: [] };
  /** Minutes already spent in a note not yet finished. */
  const progress = new Map<string, number>();
  for (let day = 0; day < days; day += 1) {
    const today = dateOf(day);
    const lay = (hour: number): Plan => {
      const input: PlanInput = {
        topics: notes.filter((n) => n.liveAt! <= moment(today, hour)),
        tasterSlug: null,
        segment: 'resident',
        dailyMinutes,
        start: START,
        today,
        finished: [...finished],
        set: settings.setOn(day),
        firsts: settings.firstsOn(day),
      };
      const laid = plan(input);
      if (o.keep) out.shown.push({ day, hour, input, plan: laid });
      return laid;
    };
    const morning = lay(0);
    out.mornings.push(morning.behind);
    out.laid.push(morning.behindAt);
    const finish = (slug: string, hour: number, secs: number | null): void => {
      finished.push({ slug, date: today, at: moment(today, hour) + finished.length, readingSeconds: secs });
      out.readDays.add(day);
    };
    if (kind === 'strict') {
      for (const hour of looks(day)) {
        let p = lay(hour);
        for (let guard = 0; p.status === 'ready' && guard < 80; guard += 1) {
          const c = p.current!;
          if (c.minutes > p.today.minutes) {
            const sofar = (progress.get(c.slug) ?? 0) + p.today.minutes;
            progress.set(c.slug, sofar);
            if (sofar >= c.minutes) finish(c.slug, hour, null);
            break;
          }
          finish(c.slug, hour, progress.get(c.slug) ? null : seconds(c.noteMinutes));
          p = lay(hour);
        }
      }
    } else if (kind === 'clock') {
      const hour = looks(day)[0]!;
      let left = lay(hour).today.minutes;
      for (let guard = 0; left > 0 && guard < 80; guard += 1) {
        const c = lay(hour).current;
        if (!c) break;
        const sofar = progress.get(c.slug) ?? 0;
        const rest = c.noteMinutes - sofar;
        if (rest > left) {
          progress.set(c.slug, sofar + left);
          break;
        }
        left -= rest;
        finish(c.slug, hour, sofar === 0 ? c.noteMinutes * 60 : null);
      }
    } else if (r() >= 0.45) {
      const hour = looks(day)[0]!;
      const n = Math.floor(r() * 5);
      for (let k = 0; k < n; k += 1) {
        const c = lay(hour).current;
        if (!c) break;
        finish(c.slug, hour + k / 10, seconds(c.noteMinutes));
      }
    }
  }
  return out;
}

/** A past day's count that a later morning gave differently, or null: no day gone by was ever re-judged. */
export function rewritten(w: Walk): string | null {
  const last = w.laid[w.laid.length - 1]!;
  for (let morning = 0; morning < w.laid.length; morning += 1) {
    const then = w.laid[morning]!;
    for (let day = 0; day < then.length; day += 1) if (then[day] !== last[day]) return `day ${day}: ${then[day]} on morning ${morning}, ${last[day]} on the last morning`;
  }
  return null;
}

/** A day with nothing finished over which the count fell, or null. */
export function fell(w: Walk): string | null {
  const last = w.laid[w.laid.length - 1]!;
  for (let day = 1; day < last.length; day += 1) if (!w.readDays.has(day) && last[day]! < last[day - 1]!) return `day ${day}: ${last[day - 1]} to ${last[day]} with nothing read`;
  return null;
}

/** A book of 8 to 47 notes: 5 to 24 minutes (`long`: every third up to four days long), half published during the plan. */
export function book(r: () => number, dailyMinutes: number, days: number, o: { long?: boolean; late?: boolean } = {}): MapTopic[] {
  return Array.from({ length: 8 + Math.floor(r() * 40) }, (_, k) => {
    const minutes = 5 + Math.floor(r() * (o.long && k % 3 === 0 ? dailyMinutes * 4 : 20));
    const late = o.late !== false && r() < 0.5;
    return note(`t${k}`, 1 + Math.floor(r() * 12), r() < 0.5, minutes, late ? dateOf(Math.floor(r() * days)) : '2025-12-28', Math.floor(r() * 24));
  });
}

/**
 * Settings written as a doctor writes them: each write, on some day `k` of the plan (or before it), sets dates from
 * the day after on, in runs and scattered, and is seen from day `k`. `first`: one topic, a chapter, or a clear, one
 * to three times, each counting from the day after it was chosen.
 */
export function written(r: () => number, notes: readonly MapTopic[], days: number, sizes: readonly number[], withFirst: boolean): Settings {
  const pick = (): number => sizes[Math.floor(r() * sizes.length)]!;
  const dense = r() < 0.5;
  const writes: Array<{ k: number; days: Array<[string, number]> }> = [];
  for (let w = 0, n = 1 + Math.floor(r() * (dense ? 14 : 6)); w < n; w += 1) {
    const k = w === 0 && r() < 0.5 ? -1 : Math.floor(r() * days);
    const from = k + 1 + Math.floor(r() * 10);
    const minutes = pick();
    const set: Array<[string, number]> = Array.from({ length: 1 + Math.floor(r() * (dense ? 10 : 6)) }, (_, x) => [dateOf(from + x), r() < 0.8 ? minutes : pick()]);
    if (r() < 0.4) for (let x = 0; x < 3; x += 1) set.push([dateOf(k + 1 + Math.floor(r() * 30)), pick()]);
    writes.push({ k, days: set });
  }
  const firsts: Array<{ k: number; choice: FirstChoice }> = [];
  for (let w = 0, n = withFirst ? 1 + Math.floor(r() * 3) : 0; w < n; w += 1) {
    const k = Math.floor(r() * days);
    const kind = r();
    const chapter = 1 + Math.floor(r() * 12);
    const slugs = kind < 0.2 ? [] : kind < 0.5 ? [notes[Math.floor(r() * notes.length)]!.slug] : notes.filter((t) => t.chapter.number === chapter).map((t) => t.slug);
    if (!firsts.some((f) => f.k === k)) firsts.push({ k, choice: { from: dateOf(k + 1), slugs: new Set(slugs) } });
  }
  firsts.sort((a, b) => a.k - b.k);
  return {
    setOn: (day) => new Map(writes.filter((w) => w.k <= day).flatMap((w) => w.days)),
    firstsOn: (day) => firsts.filter((f) => f.k <= day).map((f) => f.choice),
  };
}
