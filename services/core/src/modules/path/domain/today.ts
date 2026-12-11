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
const examWord = (name: string): string => (/^[A-Z][a-z]/.test(name) ? name[0]!.toLowerCase() + name.slice(1) : name);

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

/**
 * This week's topics by note title, in plan order (round 3, A36): every topic the schedule placed in the plan's week
 * `week` (finished ones stay listed), any unfinished one it placed in an earlier week, and the first unfinished topic
 * wherever it sits (the doctor's next read, even when it is ahead of the plan). The first unfinished topic is `now` only
 * while it is today's session (`ready`); on a done-for-today day it is tomorrow's, so it is `next`. The card's count is
 * this list's, so the count and the list always agree.
 */
export function topicsAround(p: Plan, week: number): Today['progress']['topics'] {
  const from = (week - 1) * 7;
  const to = from + 6;
  const first = p.queue.find((t) => !t.done);
  return p.queue
    .filter((t) => (t.day >= from && t.day <= to) || (!t.done && t.day < from) || t === first)
    .map((t) => ({ title: t.title, state: t.done ? ('done' as const) : t === first && p.status === 'ready' ? ('now' as const) : ('next' as const) }));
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
  const thisWeek = topicsAround(p, week);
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
      topics: thisWeek,
      thisWeek: { done: thisWeek.filter((t) => t.state === 'done').length, total: thisWeek.length },
    },
    week: weekOf(i.today, i.activeDates),
    firstMock: mock > i.today && mock < i.exam.date ? mock : null,
    reminder: i.reminder,
  };
}
