import { describe, expect, it } from 'vitest';
import { orderWith } from './first';
import { replay, type Replayed } from './gap';
import { plan, schedule, type PlanInput } from './planner';
import { dateOf, moment, note, START } from './testkit/doctors';

/** Plan with Rx, the planner's part in fixed cases: a day set short, long or off, and something chosen to read first. */
type Topic = Replayed & { m: number };
const topic = (m: number, readDay: number | null = null): Topic => ({ m, liveDay: -1, liveAt: null, readDay, readAt: readDay === null ? null : readDay * 24 + 9 });
const flat = () => (t: Topic) => t.m;
/** The minutes of the days listed, 30 on every other. */
const days = (...list: number[]) => (day: number): number => list[day] ?? 30;

describe('schedule, with days of their own minutes', () => {
  it('a day off holds nothing and is passed over; a short day holds what fits; a long one more', () => {
    expect(schedule([20, 20, 20, 20], days(30, 0, 0, 30))).toEqual({ days: [0, 3, 4, 5], passDays: 6 });
    expect(schedule([10, 10], days(0, 0, 30))).toEqual({ days: [2, 2], passDays: 3 });
    expect(schedule([14, 14, 14, 14, 14, 14, 14], days(15, 60, 30))).toEqual({ days: [0, 1, 1, 1, 1, 2, 2], passDays: 3 });
  });

  it('today off: nothing is laid on it, whatever was read', () => {
    expect(schedule([10, 10, 10], days(0, 30), 0).days).toEqual([1, 1, 1]);
    expect(schedule([10, 10, 10], days(0, 30), 25).days).toEqual([1, 1, 1]);
  });

  it('a note that fills its day runs on through the days its minutes take, a day off between them not counted', () => {
    // 80 minutes over 30, off, 30, 30: it ends on the fourth day, and the next note starts the day after.
    expect(schedule([80, 10], days(30, 0, 30, 30))).toEqual({ days: [0, 4], passDays: 5 });
    // And no day off is counted after the last note.
    expect(schedule([30], days(30, 0, 0))).toEqual({ days: [0], passDays: 1 });
  });

  it('KNOWN LIMIT: a note a minute longer than a short night takes the day after it too, however long that day is', () => {
    expect(schedule([16, 10, 10, 10], days(15, 60, 30)).days).toEqual([0, 2, 2, 2]);
    expect(schedule([15, 10, 10, 10], days(15, 60, 30)).days).toEqual([0, 1, 1, 1]);
  });
});

describe('behind, replayed over days of their own minutes', () => {
  it('a day off asks nothing: the count waits, and a long note in hand stays in hand without the day counting for it', () => {
    const ten = Array.from({ length: 12 }, () => topic(10));
    expect(replay(ten, 4, days(30, 0, 0, 30), flat).behindAt).toEqual([3, 3, 3, 6]);
    // 80 minutes over 30, off, 30, 30: owed after the fourth day; the day after asks the three tens.
    expect(replay([topic(80), topic(10), topic(10), topic(10)], 6, days(30, 0, 30, 30), flat).behindAt).toEqual([0, 0, 0, 1, 4, 4]);
  });

  it('a short day asks what fits it, a long day more', () => {
    const ten = Array.from({ length: 20 }, () => topic(10));
    expect(replay(ten, 4, days(15, 60, 30, 45), flat).behindAt).toEqual([1, 7, 10, 14]);
  });

  it('a note begun on a short day is still the note in hand the next morning, and is owed once', () => {
    // 20 minutes on a 15-minute day: in hand that day, owed after the next; then three tens, then one.
    expect(replay([topic(20), topic(10), topic(10), topic(10), topic(10)], 4, days(15, 30, 30), flat).behindAt).toEqual([0, 1, 4, 5]);
  });

  it('an owed note longer than a short night is not taken for the note in hand: the night asks its own topics, and the note is owed once (review of the plan, M3)', () => {
    // 30 a day, then two nights of 15. A 17-minute note then tens, nothing read: the plan finishes 2, 3, 4, 7 by those days.
    expect(replay([17, 10, 10, 10, 10, 10, 10].map((m) => topic(m)), 5, days(30, 15, 15, 30, 30), flat).behindAt).toEqual([2, 3, 4, 7, 7]);
  });

  it('reading on a day off is extra: each topic read takes one owed topic off, and the rest is banked', () => {
    // Two days missed at two a day (four owed), then a day off.
    const book = (readOnDayOff: number) => Array.from({ length: 30 }, (_, n) => topic(15, n < readOnDayOff ? 2 : null));
    const at = (read: number) => replay(book(read), 4, days(30, 30, 0, 30), flat).behindAt;
    expect(at(0)).toEqual([2, 4, 4, 6]);
    expect(at(1)).toEqual([2, 4, 3, 5]);
    expect(at(4)).toEqual([2, 4, 0, 2]);
    // A fifth is read ahead: it pays for one of the two the next day asks.
    expect(at(5)).toEqual([2, 4, 0, 1]);
    // By the topic, not by its minutes: a 5-minute note read on the day off takes a 15-minute topic off.
    const short = [...Array.from({ length: 4 }, () => topic(15)), topic(5, 2), ...Array.from({ length: 20 }, () => topic(15))];
    expect(replay(short, 3, days(30, 30, 0, 30), flat).behindAt).toEqual([2, 4, 3]);
    // Today being the day off, they come off at once.
    expect(replay(book(2), 2, days(30, 30, 0, 30), flat).behind).toBe(2);
  });

  it('a long note finished early saves the days it was still laid on: those up to the finish at their own minutes, those after at the daily time', () => {
    // 80 minutes, in hand on a day of 30 and a night of 15, finished on the third day (30). From the first day it
    // was in hand its run is 30, 15, 30 and one more day, so that one day is saved, counted at the daily time.
    const book = () => [topic(80, 2), ...Array.from({ length: 20 }, () => topic(10))];
    expect(replay(book(), 5, days(30, 15, 30, 30, 30), flat).behindAt).toEqual([0, 0, 0, 0, 3]);
    // Whatever the doctor sets for the days after, the days up to the finish are judged the same (review of PR 78, H2).
    expect(replay(book(), 3, (day) => days(30, 15, 30, 15, 0, 15)(day), flat, 0, undefined, 30).behindAt).toEqual([0, 0, 0]);
    expect(replay(book(), 3, (day) => days(30, 15, 30, 15, 0, 15)(day), flat, 0, undefined, 30).behind).toBe(0);
  });

  it('on a day off the first reads pay what is owed, in the order they were read; the rest is banked', () => {
    // A night of 15 with nothing read leaves one topic owed. On the day off a 5-minute note is read, then a 25-minute
    // one: the first takes the owed topic off, the second is 25 minutes read ahead, which pays one of the next day's two.
    const at = (m: number, hour: number): Topic => ({ m, liveDay: -1, liveAt: null, readDay: 1, readAt: 24 + hour });
    const book = [topic(15), topic(15), at(5, 9), at(25, 10), ...Array.from({ length: 10 }, () => topic(15))];
    expect(replay(book, 3, days(15, 0, 30), flat).behindAt).toEqual([1, 0, 1]);
  });

  it('a note in hand longer than its run already was, read on a day off, banks nothing, never less than nothing', () => {
    // A is 40 minutes on the first two days and 28 from the third (the doctor reads faster now). It was in hand for
    // two days of 30 and is owed. On the day off the doctor reads a 10-minute note, which pays for it, then A itself.
    const a = topic(0, 2);
    a.readAt = 2 * 24 + 10;
    const x = topic(10, 2);
    const book = [a, x, ...Array.from({ length: 10 }, (_, n) => topic(15, n < 3 ? 3 : null))];
    const minutesAt = (day: number) => (t: Topic) => (t === a ? (day < 2 ? 40 : 28) : t.m);
    // The fourth day's third read is 15 minutes ahead, which pays one of the fifth day's two.
    expect(replay(book, 5, days(30, 30, 0, 30, 30), minutesAt).behindAt).toEqual([0, 1, 0, 0, 1]);
  });

  it('a long note in hand that is finished on a day off banks the rest of its days, not its whole length (review of the plan, S3)', () => {
    // 80 minutes, in hand on two days of 30, finished on the third. Then nothing is read.
    const book = () => [topic(80, 2), ...Array.from({ length: 20 }, () => topic(10))];
    expect(replay(book(), 6, days(30, 30, 30), flat).behindAt).toEqual([0, 0, 0, 3, 6, 9]);
    // The third day a day off: its run was 30, 30, off, 30, so one day of 30 is saved, and no more.
    expect(replay(book(), 6, days(30, 30, 0), flat).behindAt).toEqual([0, 0, 0, 0, 3, 6]);
  });
});

describe('the plan, with set days', () => {
  const notes = Array.from({ length: 30 }, (_, k) => note(`t${k}`, 1 + k, true, 14));
  const base = { topics: notes, tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: START };
  const read = (slug: string, day: number, n = 0) => ({ slug, date: dateOf(day), at: moment(dateOf(day), 9) + n, readingSeconds: null });
  const at = (day: number, more: Partial<PlanInput>) => plan({ ...base, today: dateOf(day), finished: [], ...more });
  /** Two a day on the plan's first three days. */
  const six = [read('t0', 0), read('t1', 0, 1), read('t2', 1), read('t3', 1, 1), read('t4', 2), read('t5', 2, 1)];

  it('three days off, then back: the count does not move, and the plan ends three days later', () => {
    const set = new Map([3, 4, 5].map((d) => [dateOf(d), 0] as const));
    const off = at(3, { finished: six, set });
    expect(off).toMatchObject({ status: 'dayOff', behind: 0, onPace: true, dueLeft: 0, finishDay: 17, today: { minutes: 0, set: true, resumes: dateOf(6) } });
    expect(off.current?.slug).toBe('t6');
    expect(at(3, { finished: six }).finishDay).toBe(14);
    expect(at(6, { finished: six, set })).toMatchObject({ status: 'ready', behind: 0, behindAt: [0, 0, 0, 0, 0, 0], dueLeft: 2, finishDay: 17, today: { minutes: 30, set: false, resumes: null } });
    // Without the days off those days ask their topics (the first day's reading, a head start, pays for the first of them).
    expect(at(6, { finished: six }).behindAt).toEqual([0, 0, 0, 0, 2, 4]);
  });

  it('a day off stays a day off whatever is read on it, and the next topic moves on', () => {
    const set = new Map([[dateOf(3), 0]]);
    const one = at(3, { finished: [...six, read('t6', 3)], set });
    expect(one).toMatchObject({ status: 'dayOff', behind: 0, dueLeft: 0 });
    expect(one.current?.slug).toBe('t7');
  });

  it('reading on a day off while behind: two read take two off, at once and for good', () => {
    const set = new Map([[dateOf(3), 0]]);
    expect(at(3, { set })).toMatchObject({ status: 'dayOff', behind: 4, behindAt: [0, 2, 4] });
    const two = [read('t0', 3), read('t1', 3, 1)];
    expect(at(3, { finished: two, set }).behind).toBe(2);
    expect(at(4, { finished: two, set })).toMatchObject({ status: 'ready', behind: 2, behindAt: [0, 2, 4, 2] });
  });

  it('a short day and a long day: Today holds what fits, and says the day was set', () => {
    const set = new Map([[dateOf(2), 15], [dateOf(4), 60]]);
    const p = at(2, { finished: [read('t0', 1), read('t1', 1, 1)], set });
    expect(p).toMatchObject({ status: 'ready', dueLeft: 1, behind: 0, today: { minutes: 15, set: true, resumes: null } });
    expect(p.queue.filter((t) => !t.done).slice(0, 9).map((t) => t.day)).toEqual([2, 3, 3, 4, 4, 4, 4, 5, 5]);
  });

  it('the plan’s first day set off or short still asks nothing', () => {
    expect(at(0, { set: new Map([[START, 0]]) })).toMatchObject({ status: 'dayOff', onPace: null, behindAt: [], today: { minutes: 0, resumes: dateOf(1) } });
    expect(at(1, { finished: [read('t0', 0)], set: new Map([[START, 0]]) })).toMatchObject({ status: 'ready', behind: 0, behindAt: [0] });
    expect(at(0, { set: new Map([[START, 15]]) })).toMatchObject({ status: 'ready', dueLeft: 1, today: { minutes: 15, set: true } });
  });

  it('what is read on the plan’s first day is weighed at that day’s minutes, as a read on any day is', () => {
    // A 20-minute note read on a first day set to 15 took that day and the next: a day's time read ahead.
    const book = [note('long', 1, true, 20), ...notes];
    const next = (set?: Map<string, number>) => plan({ ...base, topics: book, today: dateOf(2), finished: [read('long', 0)], set }).behindAt;
    expect(next(new Map([[START, 15]]))).toEqual([0, 0]);
    expect(next()).toEqual([0, 1]);
  });

  it('what is read on a first day set off is read ahead all the same', () => {
    const set = new Map([[START, 0]]);
    expect(at(2, { finished: [read('t0', 0), read('t1', 0, 1)], set }).behindAt).toEqual([0, 0]);
    expect(at(2, { set }).behindAt).toEqual([0, 2]);
  });

  it('a day stored at the daily time is an ordinary day; a set day that is no number of minutes is taken as one', () => {
    expect(at(2, { set: new Map([[dateOf(2), 30]]) }).today).toEqual({ minutes: 30, set: false, resumes: null });
    for (const odd of [Number.NaN, -30, Number.POSITIVE_INFINITY]) {
      const p = at(2, { set: new Map([[dateOf(2), odd], [dateOf(3), odd], [dateOf(1), odd]]) });
      expect(p).toMatchObject({ status: 'ready', dueLeft: 2, today: { minutes: 30, set: false, resumes: null } });
      expect(p.behindAt).toEqual(at(2, {}).behindAt);
    }
  });

  it('a setting for a day to come moves neither today’s count nor any day gone by (review of PR 78, H2)', () => {
    // 30 a day. A 59-minute note is owed after the second day; a 75-minute one is read on the third, a day sooner
    // than it was laid for, and the day saved pays the first. Today is the fourth day.
    const topics = [note('a', 1, false, 59), note('b', 2, false, 75), ...Array.from({ length: 10 }, (_, k) => note(`n${k}`, 3 + k, false, 10))];
    const now = (set?: Map<string, number>) => plan({ ...base, topics, today: dateOf(4), finished: [read('b', 3)], set });
    expect(now()).toMatchObject({ behind: 0, behindAt: [0, 0, 1, 0] });
    expect(now(new Map([5, 6, 7].map((d) => [dateOf(d), 15] as const)))).toMatchObject({ behind: 0, behindAt: [0, 0, 1, 0] });
    expect(now(new Map([[dateOf(5), 0], [dateOf(6), 60]]))).toMatchObject({ behind: 0, behindAt: [0, 0, 1, 0] });
  });

  it('a path that is finished, or has nothing published, says so on a day off too', () => {
    const set = new Map([[dateOf(1), 0]]);
    expect(at(1, { topics: [], set }).status).toBe('noTopics');
    expect(at(1, { topics: notes.slice(0, 2), finished: [read('t0', 0), read('t1', 0, 1)], set }).status).toBe('pathDone');
  });

  it('every day to come set off: reading resumes on the first day that is not', () => {
    const set = new Map(Array.from({ length: 10 }, (_, k) => [dateOf(2 + k), 0] as const));
    expect(at(2, { set }).today).toEqual({ minutes: 0, set: true, resumes: dateOf(12) });
  });
});

describe('something chosen to read first', () => {
  const t = (slug: string) => ({ slug });
  const path = ['taster', 'a', 'b', 'c', 'd', 'e'].map(t);
  const slugs = (list: readonly { slug: string }[]) => list.map((x) => x.slug).join(' ');

  it('is a stable partition of the path: the taster, the chosen topics in path order, then the rest unchanged', () => {
    const on = orderWith(path, 'taster', [{ from: dateOf(5), slugs: new Set(['d', 'b', 'taster']) }], dateOf);
    expect(slugs(on(4))).toBe('taster a b c d e');
    expect(slugs(on(5))).toBe('taster b d a c e');
    expect(slugs(on(40))).toBe('taster b d a c e');
  });

  it('counts from its date; a later choice or a clear takes over from its own; a choice of nothing on the path changes nothing', () => {
    const on = orderWith(path, null, [{ from: dateOf(2), slugs: new Set(['e']) }, { from: dateOf(6), slugs: new Set(['c']) }, { from: dateOf(9), slugs: new Set() }, { from: dateOf(12), slugs: new Set(['gone']) }], dateOf);
    expect([1, 2, 5, 6, 8, 9, 12].map((d) => slugs(on(d)))).toEqual(['taster a b c d e', 'e taster a b c d', 'e taster a b c d', 'c taster a b d e', 'c taster a b d e', 'taster a b c d e', 'taster a b c d e']);
    // The same order is the same array, so a caller can tell a day the order changes.
    expect(on(2)).toBe(on(5));
    expect(on(9)).toBe(on(1));
    expect(orderWith(path, null, [], dateOf)(3)).toBe(path);
  });

  // Notes of different lengths, so the order matters to the count: the chosen two are long.
  const notes = Array.from({ length: 60 }, (_, k) => note(`t${k}`, 1 + k, true, k === 40 || k === 41 ? 28 : k % 2 ? 9 : 14));
  const base = { topics: notes, tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: START };
  const read = (slug: string, day: number, n = 0) => ({ slug, date: dateOf(day), at: moment(dateOf(day), 9) + n, readingSeconds: null });
  /** Chosen on day 9, so from day 10. */
  const firsts = [{ from: dateOf(10), slugs: new Set(['t40', 't41']) }];
  const unread = (p: ReturnType<typeof plan>) => p.queue.filter((x) => !x.done).map((x) => `${x.slug}:${x.day}`);

  it('on the day it is chosen, what Today laid keeps its place and the chosen topics come next; from the day after they lead (review of the plan, S1)', () => {
    const before = plan({ ...base, today: dateOf(9), finished: [] });
    const chosen = plan({ ...base, today: dateOf(9), finished: [], firsts });
    expect(unread(before).slice(0, 4)).toEqual(['t0:9', 't1:9', 't2:10', 't3:10']);
    expect(unread(chosen).slice(0, 5)).toEqual(['t0:9', 't1:9', 't40:10', 't41:11', 't2:12']);
    expect(chosen.current?.slug).toBe('t0');
    const next = plan({ ...base, today: dateOf(10), finished: [], firsts });
    expect(unread(next).slice(0, 4)).toEqual(['t40:10', 't41:11', 't0:12', 't1:12']);
    expect(next.current?.slug).toBe('t40');
    // With something read today already, only what still fits today keeps its place.
    const part = plan({ ...base, today: dateOf(9), finished: [read('t0', 9)], firsts });
    expect(unread(part).slice(0, 4)).toEqual(['t1:9', 't40:10', 't41:11', 't2:12']);
    // What is read keeps its place in the queue; what is unread follows the plan's order.
    const some = plan({ ...base, today: dateOf(10), finished: [read('t0', 3), read('t40', 10)], firsts });
    expect(some.queue.slice(0, 4).map((x) => `${x.slug}${x.done ? ' read' : ''}`)).toEqual(['t0 read', 't41', 't1', 't2']);
    expect(some.queue.find((x) => x.slug === 't40')).toMatchObject({ done: true, day: 10 });
  });

  it('never re-judges a day gone by: each is counted in the order the plan had on it', () => {
    // A doctor who reads the first topic every other day, in whatever order the plan has that day.
    const finished: ReturnType<typeof read>[] = [];
    const laid: number[][] = [];
    for (let day = 0; day < 16; day += 1) {
      const p = plan({ ...base, today: dateOf(day), finished, firsts: day >= 9 ? firsts : [] });
      laid.push(p.behindAt);
      if (day % 2 && p.current) finished.push(read(p.current.slug, day));
    }
    const last = laid[laid.length - 1]!;
    laid.forEach((then, morning) => expect(then, `morning ${morning}`).toEqual(last.slice(0, then.length)));
    // A doctor on pace through the ninth day who then stops: the days from the tenth ask the two long notes, one a
    // day, where the path's own order asks two topics a day. The days before are the same either way.
    const upTo9: ReturnType<typeof read>[] = [];
    for (let day = 0; day < 10; day += 1) {
      for (let p = plan({ ...base, today: dateOf(day), finished: upTo9 }); p.status === 'ready'; p = plan({ ...base, today: dateOf(day), finished: upTo9 })) upTo9.push(read(p.current!.slug, day, upTo9.length));
    }
    const own = plan({ ...base, today: dateOf(15), finished: upTo9 }).behindAt;
    const first = plan({ ...base, today: dateOf(15), finished: upTo9, firsts }).behindAt;
    // (What they read on the plan's first day, a head start, pays for one day's two short topics, not for a long note.)
    expect(own).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 6, 8]);
    expect(first).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 4, 6]);
  });
});
