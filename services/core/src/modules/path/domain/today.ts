import { addDays, daysBetween, monthsBetween, weekday, type DailyMinutes, type Reminder, type Today, type TodayTopic } from '@skillrx/contracts';
import type { MapTopic, Plan } from './planner';
import { firstMockFrom } from './preview';

type Timed = MapTopic & { minutes: number; noteMinutes: number };

export const topicWire = (t: Timed, tasterSlug: string | null): TodayTopic => ({
  slug: t.slug,
  title: t.title,
  chapter: t.chapter,
  highYield: t.highYield,
  minutes: t.minutes,
  noteMinutes: t.noteMinutes,
  checks: t.checks,
  sections: t.sections,
  taster: t.slug === tasterSlug,
});

/** An exam's name as a doctor says it mid-sentence: "Exit exam" reads "exit exam"; "NEET PG" stays as it is. */
export const examWord = (name: string): string => (/^[A-Z][a-z]/.test(name) ? name[0]!.toLowerCase() + name.slice(1) : name);

/**
 * Rx's one line under the session: why this topic, today. Built from what the planner decided, so it is never more
 * than the plan knows.
 */
export function reasonFor(p: Plan, topic: Timed, tasterSlug: string | null, examName: string, firstDay: boolean): string {
  if (topic.slug === tasterSlug && firstDay)
    return 'Your taster first: one short topic to show how a day works. It is free and never counts against your time.';
  const behind = p.onPace === false ? p.behind : 0;
  const tail = behind > 0 ? ` You are ${behind} ${behind === 1 ? 'topic' : 'topics'} behind the plan; this one closes the gap.` : '';
  // Short, and about the exam the doctor named (round 2, A41): "High-yield for your exit exam, so it comes first."
  if (topic.highYield) return `High-yield for your ${examWord(examName)}, so it comes first.${tail}`;
  return `High-yield topics come first; with those done, ${topic.title} is next in ${topic.chapter.title}.${tail}`;
}

/** The path's chapters in the order the plan takes them, with how many of each chapter's topics are finished. */
export function chaptersOf(p: Plan): Today['progress']['chapters'] {
  const out: Today['progress']['chapters'] = [];
  for (const t of p.queue) {
    let c = out.find((x) => x.number === t.chapter.number);
    if (!c) out.push((c = { number: t.chapter.number, title: t.chapter.title, done: 0, total: 0 }));
    c.total += 1;
    if (t.done) c.done += 1;
  }
  return out;
}

/** At most this many rows on the path card: the rest of the week is counted, never listed (review M1). */
export const PATH_ROWS = 6;

/**
 * This week of the plan (round 3, A36), in plan order: every topic the schedule placed in the plan's week `week`;
 * every topic the doctor finished during that plan-week (by the date they finished it, so finishing a leftover never
 * shrinks the week: review M2); any unfinished one the schedule placed in an earlier week (a leftover); and the first
 * unfinished topic wherever it sits (the doctor's next read, even when it is ahead of the plan). Today counts this set
 * and the Path lists it, so the two always agree on the week.
 */
export function weekSet(p: Plan, week: number, start: string, finishedOn: ReadonlyMap<string, string>): Plan['queue'] {
  const from = (week - 1) * 7;
  const to = from + 6;
  const weekFrom = addDays(start, from);
  const weekTo = addDays(start, to);
  const first = p.queue.find((t) => !t.done);
  const finishedThisWeek = (slug: string): boolean => {
    const d = finishedOn.get(slug);
    return d !== undefined && d >= weekFrom && d <= weekTo;
  };
  return p.queue.filter((t) => (t.day >= from && t.day <= to) || (t.done && finishedThisWeek(t.slug)) || (!t.done && t.day < from) || t === first);
}

/**
 * This week of the plan by note title in plan order, and its count: {@link weekSet}, which `thisWeek` counts whole.
 *
 * The rows are capped at {@link PATH_ROWS} (review M1): the unfinished leftovers other than the next read collapse into
 * one count (`earlier`, "+12 from earlier weeks"), and when the week alone is longer, the rows are a window around the
 * next read (up to two finished topics before it), the rest counted in `more`. The first unfinished topic is `now` only
 * while it is today's session (`ready`); on a done-for-today day it is tomorrow's, so it is `next`.
 */
export function topicsAround(
  p: Plan,
  week: number,
  start: string,
  finishedOn: ReadonlyMap<string, string>,
): Pick<Today['progress'], 'topics' | 'earlier' | 'more' | 'thisWeek'> {
  const from = (week - 1) * 7;
  const first = p.queue.find((t) => !t.done);
  const set = weekSet(p, week, start, finishedOn);
  const thisWeek = { done: set.filter((t) => t.done).length, total: set.length };
  const leftover = (t: (typeof set)[number]): boolean => !t.done && t.day < from && t !== first;
  const earlier = set.filter(leftover).length;
  const listed = set.filter((t) => !leftover(t));
  const room = PATH_ROWS - (earlier > 0 ? 1 : 0);
  const at = first ? listed.indexOf(first) : listed.length;
  const begin = Math.max(0, Math.min(at - 2, listed.length - room));
  const rows = listed.slice(begin, begin + room);
  return {
    topics: rows.map((t) => ({ title: t.title, state: t.done ? ('done' as const) : t === first && p.status === 'ready' ? ('now' as const) : ('next' as const) })),
    earlier,
    more: listed.length - rows.length,
    thisWeek,
  };
}

/** Monday to Sunday of `today`'s week, and the run of active days up to today (or up to yesterday, before today counts). */
export function weekOf(today: string, active: ReadonlySet<string>): Today['week'] {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, n) => {
    const date = addDays(monday, n);
    return { date, active: date <= today && active.has(date) };
  });
  let streak = 0;
  for (let d = active.has(today) ? today : addDays(today, -1); active.has(d); d = addDays(d, -1)) streak += 1;
  return { days, streak };
}

export interface TodayInput {
  plan: Plan;
  tasterSlug: string | null;
  today: string;
  start: string;
  exam: { id: string; name: string; date: string };
  dailyMinutes: DailyMinutes;
  activeDates: ReadonlySet<string>;
  reminder: Reminder | null;
  /** True until the doctor has finished any topic. */
  firstDay: boolean;
  /** The date (the doctor's) each finished topic was finished on, by slug: what this plan-week holds (review M2). */
  finishedOn: ReadonlyMap<string, string>;
  /**
   * Today's recall (learning's cards, R1-07): cards still to rate, their minutes and the ratings given today; or null:
   * none due and none rated today, or Today's recall is switched off (RECALL_IN_TODAY).
   */
  recall?: { cards: number; minutes: number; answered: number } | null;
}

/** Assembles Today (spine step 10) from the plan: recall first when there is one, then the topic. A question set is not built yet: null. */
export function todayFrom(i: TodayInput): Today {
  const p = i.plan;
  const elapsed = Math.max(0, daysBetween(i.start, i.today));
  const week = Math.floor(elapsed / 7) + 1;
  const mock = firstMockFrom(i.start, i.exam.date);
  const topic = p.status === 'ready' && p.current ? p.current : null;
  // The session's recall step: only while cards are still to rate. Today's `recall` also says when it is done.
  const toRate = i.recall && i.recall.cards > 0 ? { cards: i.recall.cards, minutes: i.recall.minutes } : null;
  const around = topicsAround(p, week, i.start, i.finishedOn);
  return {
    status: p.status,
    date: i.today,
    exam: { ...i.exam, daysLeft: Math.max(0, daysBetween(i.today, i.exam.date)), monthsLeft: monthsBetween(i.today, i.exam.date) },
    dailyMinutes: i.dailyMinutes,
    onPace: p.onPace,
    session: topic
      ? {
          // The session's own length: recall's minutes plus the topic's reading time (questions add theirs once they
          // exist), never the daily budget, which may hold several topics.
          minutes: topic.minutes + (toRate?.minutes ?? 0),
          recall: toRate,
          topic: topicWire(topic, i.tasterSlug),
          questions: null,
          reason: reasonFor(p, topic, i.tasterSlug, i.exam.name, i.firstDay),
        }
      : null,
    recall: i.recall && (i.recall.cards > 0 || i.recall.answered > 0) ? i.recall : null,
    next: p.status === 'doneToday' && p.current ? topicWire(p.current, i.tasterSlug) : null,
    firstDay: i.firstDay,
    progress: {
      topicsDone: p.finishedCount,
      topicsTotal: p.queue.length,
      // One source for the bar and the count (A36): finished topics of the path's topics.
      percent: p.queue.length ? Math.floor((p.finishedCount / p.queue.length) * 100) : 0,
      week,
      weeks: Math.max(week, Math.ceil(Math.max(1, daysBetween(i.start, i.exam.date)) / 7)),
      chapters: chaptersOf(p),
      ...around,
    },
    week: weekOf(i.today, i.activeDates),
    firstMock: mock > i.today && mock < i.exam.date ? mock : null,
    reminder: i.reminder,
  };
}
