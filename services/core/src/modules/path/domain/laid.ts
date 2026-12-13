import { daysBetween, INDIA_TIME_ZONE, readingDate, type DailyMinutes, type SegmentId } from '@skillrx/contracts';
import type { ProfileState } from './profile';

/**
 * What every screen of the plan (Today, the Library, the Path) starts from, pure: whether a goal can be planned, and
 * the doctor's own dates. One copy, so the three never disagree about who has a plan or which day it is.
 */

/** A goal the planner can lay: a stage, a daily time, an exam date, and an exam the catalogue still offers. */
export interface PlannableGoal {
  segment: SegmentId;
  dailyMinutes: DailyMinutes;
  targetDate: string;
  specialtyId: string | null;
  exam: { id: string; name: string };
}

/** `exam`: the catalogue's entry for the goal's exam, or null when it is no longer offered. Null: nothing to plan. */
export function plannable(s: ProfileState, exam: { id: string; name: string } | null): PlannableGoal | null {
  if (!s.segment || !s.dailyMinutes || !s.targetDate || !exam) return null;
  return { segment: s.segment, dailyMinutes: s.dailyMinutes, targetDate: s.targetDate, specialtyId: s.specialtyId, exam: { id: exam.id, name: exam.name } };
}

export interface PlanDates {
  /** The doctor's time zone: their device's (sent when onboarding finished, and with the reminder), else India's. */
  tz: string;
  /** The doctor's reading day today (it turns at 4 am in their zone). */
  today: string;
  /** The reading day the plan in force started on; never after today. */
  start: string;
  /** The week of the plan today falls in (1 is its first week). */
  week: number;
  /** The moment these dates were read at. */
  at: Date;
}

export function planDates(planStartedAt: Date, timezone: string | null, now: Date): PlanDates {
  const tz = timezone ?? INDIA_TIME_ZONE;
  // The plan's day is the reading day, which turns at 4 am as the meter's and recall's do: reading past midnight
  // belongs to the evening it began in.
  const today = readingDate(now, tz);
  const started = readingDate(planStartedAt, tz);
  const start = started < today ? started : today;
  return { tz, today, start, week: Math.floor(Math.max(0, daysBetween(start, today)) / 7) + 1, at: now };
}
