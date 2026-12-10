import { check, date, pgSchema, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';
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
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('profiles_residency_year_ck', sql`${t.residencyYear} is null or ${t.residencyYear} between 1 and 3`),
    check('profiles_daily_minutes_ck', sql`${t.dailyMinutes} is null or ${t.dailyMinutes} in (15, 30, 45, 60)`),
    check('profiles_target_date_set_by_ck', sql`${t.targetDateSetBy} is null or ${t.targetDateSetBy} in ('calendar', 'doctor')`),
  ],
);
