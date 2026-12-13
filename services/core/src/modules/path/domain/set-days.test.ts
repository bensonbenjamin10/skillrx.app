import { describe, expect, it } from 'vitest';
import { replay, type Replayed } from './gap';
import { plan, schedule } from './planner';
import { book, breathe, dateOf, fell, LONG_RUN, note, rewritten, rng, walk, written, type Kind, type Settings } from './testkit/doctors';

/**
 * Plan with Rx: a day can be set shorter, longer or off, and the doctor can choose what to read first. The planner's
 * promises (docs/domains/path.md, rule 5) must hold with them, on generated doctors: fixed cases missed every real
 * fault of the count (PR 67).
 */
const DAYS = 45;
const SIZES = [[0, 15, 30, 45, 60], [0, 15], [15, 45, 60], [0, 0, 15, 60]] as const;

/** One generated doctor: a book, settings written over the plan's days, and a way of reading. */
function doctor(seed: number, kind: Kind, long: boolean) {
  const r = rng(seed * 31 + kind.length * 3 + (long ? 1 : 0));
  const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
  const notes = book(r, daily, DAYS, { long, late: kind !== 'clock' || r() < 0.5 });
  const settings = written(r, notes, DAYS, SIZES[Math.floor(r() * 4)]!, r() < 0.5);
  const timed = r() < 0.5;
  const seconds = (m: number): number | null => (timed ? Math.round(m * 60 * (0.5 + r() * 1.5)) : null);
  const hours = Array.from({ length: DAYS }, () => [1 + Math.floor(r() * 7), 9 + Math.floor(r() * 6), 16 + Math.floor(r() * 8)]);
  const three = r() < 0.3 && kind === 'strict';
  return walk(notes, daily, DAYS, settings, kind, { looks: (d) => (three ? hours[d]! : hours[d]!.slice(0, 1)), seconds: kind === 'clock' ? undefined : seconds, r });
}

describe('with set days and a topic or part chosen first', () => {
  for (const long of [false, true]) {
    const notes = long ? 'notes up to four days long' : 'short notes';
    it(`a doctor who reads all Today offers, nothing on a day off, is never behind (${notes})`, async () => {
      for (let seed = 1; seed <= 60; seed += 1) {
        expect(Math.max(...doctor(seed, 'strict', long).mornings), `seed ${seed}`).toBe(0);
        await breathe();
      }
    }, LONG_RUN);

    it(`nor is one who reads exactly the day's minutes, a half-read note carried over (${notes})`, async () => {
      for (let seed = 1; seed <= 60; seed += 1) {
        expect(Math.max(...doctor(seed, 'clock', long).mornings), `seed ${seed}`).toBe(0);
        await breathe();
      }
    }, LONG_RUN);

    it(`no day gone by is ever re-judged: not by later reading, later settings or a later reading speed; and the count never falls over a day with nothing read (${notes})`, async () => {
      for (let seed = 1; seed <= 50; seed += 1) {
        for (const kind of ['strict', 'clock', 'skip'] as Kind[]) {
          const w = doctor(seed, kind, long);
          expect(rewritten(w), `seed ${seed}, ${kind}`).toBeNull();
          expect(fell(w), `seed ${seed}, ${kind}`).toBeNull();
        }
        await breathe();
      }
    }, LONG_RUN);
  }

  it('a setting for a day to come never moves today’s count or a day gone by: every plan shown, laid again with other days ahead (review of PR 78, H2)', async () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      for (const kind of ['strict', 'skip'] as Kind[]) {
        const r = rng(seed * 13 + kind.length);
        const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
        const notes = book(r, daily, 30, { long: true });
        const settings = written(r, notes, 30, SIZES[Math.floor(r() * 4)]!, false);
        const seconds = (m: number): number => Math.round(m * 60 * (0.5 + r() * 1.5));
        const w = walk(notes, daily, 30, settings, kind, { seconds, r, keep: true });
        for (const s of w.shown.filter((_, n) => n % 3 === 0)) {
          const set = new Map(s.input.set);
          for (let n = 1 + Math.floor(r() * 6); n > 0; n -= 1) set.set(dateOf(s.day + 1 + Math.floor(r() * 8)), [0, 15, 30, 45, 60][Math.floor(r() * 5)]!);
          const other = plan({ ...s.input, set });
          expect([other.behind, other.behindAt], `seed ${seed}, ${kind}, day ${s.day}`).toEqual([s.plan.behind, s.plan.behindAt]);
        }
        await breathe();
      }
    }
  }, LONG_RUN);

  it('holds for the doctors the boards draw: long notes with every third day off; notes a little longer than a run of short nights; days off, short and long at random', async () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const r = rng(seed);
      const kinds: Array<[() => number, (day: number) => number | undefined]> = [
        [() => 50 + Math.floor(r() * 40), (d) => (d % 3 === 2 ? 0 : undefined)],
        [() => 16 + Math.floor(r() * 10), (d) => (d % 7 === 6 ? 60 : d % 7 < 4 ? 15 : undefined)],
        [() => 20 + Math.floor(r() * 20), () => [0, 15, 60, undefined, undefined][Math.floor(r() * 5)]],
      ];
      kinds.forEach(([minutes, minutesOn], n) => {
        const notes = Array.from({ length: 30 }, (_, k) => note(`t${k}`, 1 + k, false, minutes(), r() < 0.7 ? '2025-12-28' : dateOf(Math.floor(r() * 30)), Math.floor(r() * 24)));
        const set = new Map<string, number>();
        for (let d = 0; d < 40; d += 1) {
          const m = minutesOn(d);
          if (m !== undefined) set.set(dateOf(d), m);
        }
        const settings: Settings = { setOn: () => set, firstsOn: () => [] };
        for (const kind of ['strict', 'clock', 'skip'] as Kind[]) {
          const w = walk(notes, 30, 40, settings, kind, { r });
          if (kind !== 'skip') expect(Math.max(...w.mornings), `doctors ${n}, seed ${seed}, ${kind}`).toBe(0);
          expect(rewritten(w), `doctors ${n}, seed ${seed}, ${kind}`).toBeNull();
          expect(fell(w), `doctors ${n}, seed ${seed}, ${kind}`).toBeNull();
        }
      });
      await breathe();
    }
  }, LONG_RUN);

  it('a day is judged at the minutes Today laid on it: a follower whose longer days are capped while they have no plan, and stored as capped, is never behind (review of the plan, M1)', async () => {
    // What the server will do (Plan with Rx, the settings service): from today on, a day set above the free limit is
    // laid at the limit for a doctor with no plan, and today's capped minutes are stored. So each day gone by keeps
    // what Today showed on it, whatever the doctor is entitled to later.
    for (let seed = 1; seed <= 40; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30][Math.floor(r() * 2)]!;
      const notes = Array.from({ length: 60 }, (_, k) => note(`t${k}`, 1 + k, false, 6 + Math.floor(r() * 12)));
      const asked = new Map<number, number>();
      for (let d = 3; d < 25; d += 1) if (r() < 0.4) asked.set(d, [45, 60][Math.floor(r() * 2)]!);
      const [lapses, returns] = [2 + Math.floor(r() * 10), 14 + Math.floor(r() * 10)];
      const limitOn = (day: number): number | null => (day >= lapses && day < returns ? Math.max(15, daily) : null);
      const capped = (minutes: number, limit: number | null): number => (limit === null ? minutes : Math.min(minutes, limit));
      // A day gone by holds what was stored on it; a day from today on is seen through today's limit.
      const settings: Settings = { setOn: (today) => new Map([...asked].map(([d, m]) => [dateOf(d), capped(m, limitOn(Math.min(d, today)))])), firstsOn: () => [] };
      for (const kind of ['strict', 'clock'] as Kind[]) {
        const w = walk(notes, daily, 30, settings, kind, { r });
        expect(Math.max(...w.mornings), `seed ${seed}, ${kind}`).toBe(0);
        expect(rewritten(w), `seed ${seed}, ${kind}`).toBeNull();
      }
      await breathe();
    }
  }, LONG_RUN);
});

describe('the count against the plan, with set days', () => {
  type Topic = Replayed & { m: number };
  /** The day each topic ends on, laid from day 0: the day `schedule` gives it, or for one that fills its day the last day its minutes take. */
  const ends = (minutes: readonly number[], cap: (day: number) => number): number[] => {
    // One more minute after the last, to see where the last one ends.
    const { days } = schedule([...minutes, 1], cap);
    return minutes.map((_, n) => {
      const next = days[n + 1]!;
      if (next === days[n]) return next;
      // The topics of a day end on it, but the last, which may run on: it ends the day before the next begins,
      // days off before that one not counted.
      let last = next - 1;
      while (last > days[n]! && cap(last) === 0) last -= 1;
      return last;
    });
  };

  it('with nothing read, it is what a plan laid on the first day would have finished by then: 3,000 books over days off, short and long (review of the plan, M3)', () => {
    for (let seed = 1; seed <= 3000; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const sizes = [[0, 15, 30, 45, 60], [0, 15], [15, 60]][seed % 3]!;
      const set = new Map<number, number>();
      for (let d = 0; d < 60; d += 1) if (r() < 0.35) set.set(d, sizes[Math.floor(r() * sizes.length)]!);
      const cap = (d: number): number => set.get(d) ?? daily;
      const minutes = Array.from({ length: 5 + Math.floor(r() * 25) }, () => 4 + Math.floor(r() * (seed % 2 ? 25 : 90)));
      const end = ends(minutes, cap);
      const { behindAt } = replay(minutes.map((m): Topic => ({ m, liveDay: -1, liveAt: null, readDay: null, readAt: null })), Math.max(...end) + 3, cap, () => (t) => t.m);
      expect(behindAt, `seed ${seed}: daily ${daily}, notes ${minutes.join(' ')}`).toEqual(behindAt.map((_, d) => end.filter((e) => e <= d).length));
    }
  });
});
