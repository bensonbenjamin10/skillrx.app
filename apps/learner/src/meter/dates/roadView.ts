import { daysBetween, formatDayMonth, type PlanFinishes } from '@skillrx/contracts';

/** A page standing on the road: its middle's place, and which side its words stand (the left where there is room). */
export interface RoadStop {
  x: number;
  left: boolean;
  day: string;
}
export interface Road {
  free: RoadStop;
  plan: RoadStop;
  exam: { x: number; left: boolean; day: string };
}

/** Room kept at the road's two ends, and what a page's words, and the exam's flag, need beside them. */
const START = 8;
const END = 18;
const WORDS = 92;
const FLAG = 150;
/** The road runs this many days past the last thing on it. */
const PAST = 6;

/**
 * Where today, the two finishes and the exam stand on a road `width` wide, by their days. The road is as long at every
 * time she can choose, so only the plan's page moves when she changes it. Days carry their year once the road runs
 * through more than one new year.
 */
export function roadOf(f: Pick<PlanFinishes, 'today' | 'exam' | 'free' | 'withPlan'>, minutes: number, width: number): Road {
  const chosen = f.withPlan.find((m) => m.minutes === minutes) ?? f.withPlan[0]!;
  const far = Math.max(...[f.exam.date, f.free.by, ...f.withPlan.map((m) => m.by)].map((d) => daysBetween(f.today, d))) + PAST;
  const at = (date: string): number => Math.round(START + (Math.max(0, daysBetween(f.today, date)) / far) * (width - START - END));
  const last = [f.exam.date, f.free.by].sort().at(-1)!;
  const year = Number(last.slice(0, 4)) - Number(f.today.slice(0, 4)) > 1;
  const stop = (date: string): RoadStop => ({ x: at(date), left: at(date) >= WORDS, day: formatDayMonth(date, year) });
  const exam = at(f.exam.date);
  return { free: stop(f.free.by), plan: stop(chosen.by), exam: { x: exam, left: exam > width - FLAG - (year ? 30 : 0), day: formatDayMonth(f.exam.date, year) } };
}

/** The road, said to a screen reader. */
export function roadSaid(f: PlanFinishes, minutes: number): string {
  const chosen = f.withPlan.find((m) => m.minutes === minutes) ?? f.withPlan[0]!;
  return `With ${chosen.minutes} minutes a day you finish on ${formatDayMonth(chosen.by, true)}. On ${f.free.minutes} free minutes, on ${formatDayMonth(f.free.by, true)}. ${f.exam.name} is on ${formatDayMonth(f.exam.date, true)}.`;
}

/** The daily time a plan started here sets, or null: free reading is enough, or it is her time already. */
export const dailyTimeSet = (f: PlanFinishes | null, minutes: number | null): PlanFinishes['suggested'] | null => {
  if (!f || f.kind === 'enough') return null;
  const m = f.withPlan.find((x) => x.minutes === minutes)?.minutes ?? null;
  return m === f.dailyMinutes ? null : m;
};
