import { sql } from 'drizzle-orm';
import { check, date, index, integer, pgSchema, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/**
 * The billing context owns this schema: the reading meter, its allowance credits, and entitlements (plans). No other
 * context reads it. `doctor_id` is identity's id and `topic_slug` content's slug, carried without foreign keys.
 */
export const billing = pgSchema('billing');

/**
 * One reading day of one doctor: from the reset hour in their zone to the next. `starts_at` / `ends_at` are fixed when
 * the day opens, and a new day opens only once the last one has ended, so changing the profile's zone can never
 * start a second day early. `used_seconds` is the counted reading time; `last_beat_at` the server time of the last
 * counted beat (the wall-clock clamp).
 */
export const meterDays = billing.table(
  'meter_days',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** The calendar date of the day's start in `timezone`. */
    localDate: date('local_date').notNull(),
    timezone: text('timezone').notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    usedSeconds: integer('used_seconds').notNull().default(0),
    lastBeatAt: timestamp('last_beat_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('meter_days_doctor_start_uq').on(t.doctorId, t.startsAt),
    index('meter_days_doctor_end_idx').on(t.doctorId, t.endsAt),
    check('meter_days_window_ck', sql`${t.endsAt} > ${t.startsAt}`),
    check('meter_days_used_ck', sql`${t.usedSeconds} >= 0`),
  ],
);

/**
 * The allowance ledger: each row adds seconds to one reading day. Today the only source is `free_daily` (the daily
 * free minutes, written when the day opens, from configuration). A future rule that adjusts allowance adds a source
 * and rows, never a rewrite (canon 07: "Earn minutes by recalling" is not built). One `free_daily` credit per day.
 */
export const meterCredits = billing.table(
  'meter_credits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    dayId: uuid('day_id')
      .notNull()
      .references(() => meterDays.id),
    doctorId: uuid('doctor_id').notNull(),
    source: text('source').notNull(),
    seconds: integer('seconds').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('meter_credits_free_daily_uq').on(t.dayId).where(sql`${t.source} = 'free_daily'`),
    index('meter_credits_day_idx').on(t.dayId),
    check('meter_credits_source_ck', sql`${t.source} in ('free_daily')`),
    check('meter_credits_seconds_ck', sql`${t.seconds} >= 0`),
  ],
);

/**
 * Every reading beat the reader sent, by the app's id, so a retry is counted once. `counted_seconds` is what the
 * server counted after clamping (0 at the limit, for the taster, or for a doctor with a plan is never stored: those
 * beats are not recorded).
 */
export const meterBeats = billing.table(
  'meter_beats',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    dayId: uuid('day_id')
      .notNull()
      .references(() => meterDays.id),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    claimedSeconds: integer('claimed_seconds').notNull(),
    countedSeconds: integer('counted_seconds').notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('meter_beats_day_idx').on(t.dayId),
    check('meter_beats_seconds_ck', sql`${t.countedSeconds} >= 0 and ${t.countedSeconds} <= ${t.claimedSeconds}`),
  ],
);

/**
 * Where free time ran out in a topic: the block the doctor was in when a beat used up the day's allowance. They may
 * read to its end; the server refuses a reading position or an answer past it (or past the place they had already
 * reached) until the next day or a plan. `block_index` is the block's place when it was recorded, used if a later
 * version drops the block.
 */
export const meterStops = billing.table(
  'meter_stops',
  {
    dayId: uuid('day_id')
      .notNull()
      .references(() => meterDays.id),
    topicSlug: text('topic_slug').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    blockId: text('block_id').notNull(),
    blockIndex: integer('block_index').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ name: 'meter_stops_pk', columns: [t.dayId, t.topicSlug] })],
);

/**
 * A doctor's plan. R1-09 (store purchase through the store port) writes these; until then nothing in the product
 * grants one. Unlimited reading while `status` is 'active' and `period_end` is in the future.
 */
export const entitlements = billing.table(
  'entitlements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** A configured plan id ('monthly', 'yearly'). */
    plan: text('plan').notNull(),
    status: text('status').notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    /** Who granted it: 'store' (App Store / Google Play via the store port), 'web' (web checkout), 'grant' (support). */
    source: text('source').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('entitlements_doctor_idx').on(t.doctorId, t.periodEnd),
    check('entitlements_status_ck', sql`${t.status} in ('active', 'cancelled', 'expired', 'refunded')`),
    check('entitlements_source_ck', sql`${t.source} in ('store', 'web', 'grant')`),
  ],
);
