import { boolean, check, date, index, integer, jsonb, pgSchema, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/** The path context owns this schema. No other context reads these tables (CLAUDE.md §2). */
export const path = pgSchema('path');

/**
 * A doctor's learning profile: where they stand and what they are aiming for (spine steps 4–7). One row per doctor,
 * created by the first onboarding save. `doctor_id` is the identity context's doctor id, carried without a foreign
 * key: contexts never join each other's tables. Segment, specialty and exam are ids from the curriculum catalogue,
 * checked by the service, so a catalogue change is a code change and never a migration.
 */
export const profiles = path.table(
  'profiles',
  {
    doctorId: uuid('doctor_id').primaryKey(),
    segment: text('segment'),
    /** Residents only: 1, 2 or 3. */
    residencyYear: smallint('residency_year'),
    specialtyId: text('specialty_id'),
    examId: text('exam_id'),
    /** The exam date the path is planned to, in India time. */
    targetDate: date('target_date', { mode: 'string' }),
    /** 'calendar' while it is the exam's usual date; 'doctor' once the doctor changed it. */
    targetDateSetBy: text('target_date_set_by'),
    dailyMinutes: smallint('daily_minutes'),
    /** Set once, when the doctor finishes onboarding ("Start my taster topic"). Later edits keep it. */
    completedAt: timestamp('completed_at', { withTimezone: true }),
    /**
     * When the current plan starts (R1-10): set to the moment a finished doctor switches stage or goal, so the path
     * re-plans from that day. Null: the plan starts when onboarding finished (`completed_at`).
     */
    planStartedAt: timestamp('plan_started_at', { withTimezone: true }),
    /** When Rx reminds the doctor each day, "HH:MM" on a 24-hour clock in `timezone` (spine step 9). Null: not set. */
    reminderTime: text('reminder_time'),
    /** The IANA time zone the reminder time is in ("Asia/Kolkata"), from the doctor's device. */
    timezone: text('timezone'),
    /** The channels the doctor chose for the reminder; engagement's scheduler sends on them (R1-13). */
    reminderPush: boolean('reminder_push').notNull().default(false),
    reminderWhatsapp: boolean('reminder_whatsapp').notNull().default(false),
    /**
     * When the reminder's time (or the zone it is read in) was last set. A reminder whose time today came before this
     * is not sent today: setting 9 pm at 9:05 pm starts tomorrow, it never fires within the minute (R1-13). Null: set
     * before this column existed, no limit.
     */
    reminderSetAt: timestamp('reminder_set_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('profiles_residency_year_ck', sql`${t.residencyYear} is null or ${t.residencyYear} between 1 and 3`),
    check('profiles_daily_minutes_ck', sql`${t.dailyMinutes} is null or ${t.dailyMinutes} in (15, 30, 45, 60)`),
    check('profiles_reminder_time_ck', sql`${t.reminderTime} is null or ${t.reminderTime} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`),
    check('profiles_reminder_has_zone_ck', sql`${t.reminderTime} is null or ${t.timezone} is not null`),
    check('profiles_target_date_set_by_ck', sql`${t.targetDateSetBy} is null or ${t.targetDateSetBy} in ('calendar', 'doctor')`),
    /** The reminder scheduler's lookup: doctors in a zone whose reminder time is in the window (engagement, R1-13). */
    index('profiles_reminder_idx').on(t.timezone, t.reminderTime),
  ],
);

/** A goal as the history keeps it: the answers that shape the plan. Ids are curriculum's, as on the profile. */
export interface GoalSnapshot {
  segment: string | null;
  residencyYear: number | null;
  specialtyId: string | null;
  examId: string | null;
  targetDate: string | null;
  dailyMinutes: number | null;
}

/**
 * Every switch of a finished doctor's stage or goal (spine step 14, R1-10): what the goal was, what it became, when,
 * and how many topics the doctor had finished on the earlier plan. Written in the same transaction as the profile,
 * under its row lock, so two switches at once chain (the second's `from` is the first's `to`). Append-only.
 */
export const goalChanges = path.table(
  'goal_changes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    changedAt: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
    from: jsonb('from').$type<GoalSnapshot>().notNull(),
    to: jsonb('to').$type<GoalSnapshot>().notNull(),
    /** Topics finished between the earlier plan's start and the switch. */
    topicsFinished: integer('topics_finished').notNull(),
  },
  (t) => [
    index('goal_changes_doctor_idx').on(t.doctorId, t.changedAt),
    check('goal_changes_topics_finished_ck', sql`${t.topicsFinished} >= 0`),
  ],
);
