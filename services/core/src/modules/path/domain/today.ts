import { addDays, daysBetween, monthsBetween, weekday, type DailyMinutes, type Reminder, type Today, type TodayTopic } from '@skillrx/contracts';
import type { MapTopic, Plan } from './planner';
import { firstMockAhead } from './preview';

type Timed = MapTopic & { minutes: number; noteMinutes: number };
/** What the doctor asked to read first, in force today (Your weeks): a part of the book by its title, or one topic. */
export interface ChosenFirst {
  label: string;
  kind: 'topic' | 'part';
  slugs: ReadonlySet<string>;
}

export const topicWire = (t: Timed, tasterSlug: string | null): TodayTopic => ({
  slug: t.slug,
  title: t.title,
  chapter: { number: t.chapter.number, title: t.chapter.title },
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
export function reasonFor(p: Plan, topic: Timed, tasterSlug: string | null, examName: string, firstDay: boolean, chosen: ChosenFirst | null = null): string {
  if (topic.slug === tasterSlug && firstDay)
    return 'Your taster first: one short topic to show how a day works. It is free and never counts against your time.';
  const behind = p.onPace === false ? p.behind : 0;
  // Said as it is: today's own topics keep the count where it is, what is read beyond them ("extra") brings it down
  // (planner rule 5; the words are the design pass's on PR 67).
  const tail = behind === 1 ? ' You are 1 topic behind the plan. One extra topic closes the gap.' : behind > 1 ? ` You are ${behind} topics behind the plan. Each extra topic you read closes the gap by one.` : '';
  // The doctor's own choice (Your weeks) is the reason, whatever the book's order says.
  if (chosen?.slugs.has(topic.slug)) return `${chosen.kind === 'part' ? `You asked to read ${chosen.label} first.` : 'You asked to read this first.'}${tail}`;
  // Short, and about the exam the doctor named (round 2, A41): "High-yield for your exit exam, so it comes first."
  if (topic.highYield) return `High-yield for your ${examWord(examName)}, so it comes first.${tail}`;
  return `High-yield topics come first; with those done, ${topic.title} is next in ${topic.chapter.title}.${tail}`;
}

/** The path's chapters in the order the plan takes them, with how many of each chapter's topics are finished. */
export function chaptersOf(p: Plan): Today['progress']['chapters'] {
  // Two books of a subject both have a Chapter 1.
  const out = new Map<string, Today['progress']['chapters'][number]>();
  for (const t of p.queue) {
    const key = `${t.chapter.bookAt ?? 0}.${t.chapter.number}`;
    const c = out.get(key) ?? { number: t.chapter.number, title: t.chapter.title, done: 0, total: 0 };
    out.set(key, c);
    c.total += 1;
    if (t.done) c.done += 1;
  }
  return [...out.values()];
}

/**
 * Monday to Sunday of `today`'s week, and the run of active days up to today (or up to yesterday, before today counts).
 * `off`: the days the doctor set off (Your weeks), gone by or ahead. A day off does not end the run: one that was not
 * read on is passed over, one that was counts like any day (D-53). `before`: a day ahead of `start`, the path's first.
 */
export function weekOf(today: string, active: ReadonlySet<string>, off: ReadonlySet<string> = new Set(), start: string | null = null): Today['week'] {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, n) => {
    const date = addDays(monday, n);
    return { date, active: date <= today && active.has(date), off: off.has(date), before: start !== null && date < start };
  });
  let streak = 0;
  for (let d = active.has(today) ? today : addDays(today, -1); active.has(d) || off.has(d); d = addDays(d, -1)) streak += active.has(d) ? 1 : 0;
  return { days, streak };
}

/**
 * The first unread topic laid on a day after today (`elapsed` days into the plan), with its date: "Next, on Monday".
 * Null when nothing unread lies beyond today.
 */
export function laterOf(p: Plan, elapsed: number, start: string, tasterSlug: string | null): Today['later'] {
  const t = p.queue.find((q) => !q.done && q.day > elapsed);
  return t ? { topic: topicWire(t, tasterSlug), on: addDays(start, t.day) } : null;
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
  /** The days the doctor set off (Your weeks); absent: none. */
  offDates?: ReadonlySet<string>;
  /** What the doctor asked to read first, in force today; absent or null: nothing. */
  chosen?: ChosenFirst | null;
}

/** Assembles Today (spine step 10) from the plan: recall first when there is one, then the topic. A question set is not built yet: null. */
export function todayFrom(i: TodayInput): Today {
  const p = i.plan;
  const elapsed = Math.max(0, daysBetween(i.start, i.today));
  const week = Math.floor(elapsed / 7) + 1;
  const topic = p.status === 'ready' && p.current ? p.current : null;
  // The session's recall step: only while cards are still to rate. Today's `recall` also says when it is done.
  const toRate = i.recall && i.recall.cards > 0 ? { cards: i.recall.cards, minutes: i.recall.minutes } : null;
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
          reason: reasonFor(p, topic, i.tasterSlug, i.exam.name, i.firstDay, i.chosen),
        }
      : null,
    recall: i.recall && (i.recall.cards > 0 || i.recall.answered > 0) ? i.recall : null,
    // A day done, or a day off (D-53): the topic the plan goes on with, which the doctor may start now as an extra.
    next: (p.status === 'doneToday' || p.status === 'dayOff') && p.current ? topicWire(p.current, i.tasterSlug) : null,
    firstDay: i.firstDay,
    progress: {
      topicsDone: p.finishedCount,
      topicsTotal: p.queue.length,
      // One source for the bar and the count (A36): finished topics of the path's topics.
      percent: p.queue.length ? Math.floor((p.finishedCount / p.queue.length) * 100) : 0,
      week,
      weeks: Math.max(week, Math.ceil(Math.max(1, daysBetween(i.start, i.exam.date)) / 7)),
      chapters: chaptersOf(p),
    },
    week: weekOf(i.today, i.activeDates, i.offDates, i.start),
    finishBy: p.finishDay === null ? null : addDays(i.start, p.finishDay),
    later: laterOf(p, elapsed, i.start, i.tasterSlug),
    // The planner does not know the exam: a day off with no reading day left before it resumes nowhere.
    // On a day off: what was read today was read ahead ("You read ahead today.", D-53).
    readAhead: p.status === 'dayOff' && p.finishedToday,
    day: { ...p.today, resumes: p.today.resumes && p.today.resumes <= i.exam.date ? p.today.resumes : null },
    firstMock: firstMockAhead(i.start, i.today, i.exam.date),
    reminder: i.reminder,
  };
}
