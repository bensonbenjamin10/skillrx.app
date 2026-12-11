import { sql } from 'drizzle-orm';
import { check, date, index, pgSchema, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** The engagement context owns this schema: Rx's daily reminder and, later, nudges. No other context reads it. */
export const engagement = pgSchema('engagement');

/**
 * One row per doctor and reading day on which Rx's daily reminder came due (spine step 9). The row is claimed (inserted
 * on conflict do nothing) before any vendor is called, so two replicas, two ticks or a restart never send twice: the
 * unique key is the doctor's reading day. Its outcome is written after: `sent` (at least one channel took it), `failed`
 * (every channel tried refused), `skipped` (nothing to do today, or no channel to reach them by). `sending` is set just
 * before the first vendor call: a row left `sending` (the process died mid-send) is never retried, since a vendor may
 * have taken it (a missed reminder beats a doubled one). A row left `claimed` never reached a vendor, so a later tick
 * may claim it again once it is stale (ADR-0006). `doctor_id` is identity's id, without a foreign key.
 */
export const reminders = engagement.table(
  'reminders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** The doctor's reading day (contracts `readingDate`: it turns at 6 am in their zone). */
    readingDay: date('reading_day', { mode: 'string' }).notNull(),
    /** The moment the reminder was due: the doctor's reminder time in their zone, on that reading day. */
    dueAt: timestamp('due_at', { withTimezone: true }).notNull(),
    /** When the row was last claimed; a stale `claimed` row is claimed again with a new value (the claim's fence). */
    claimedAt: timestamp('claimed_at', { withTimezone: true }).notNull().defaultNow(),
    /** 'claimed', 'sending', 'sent', 'failed' or 'skipped'. */
    status: text('status').notNull().default('claimed'),
    /** The typed reason for the outcome (REMINDER_SENT, NOTHING_TO_DO, NO_CHANNEL, REMINDER_FAILED, ...). */
    code: text('code'),
    /** Each channel's typed outcome (SENT, NO_DEVICE, WHATSAPP_NOT_CONFIGURED, ...); null when not chosen. */
    pushOutcome: text('push_outcome'),
    whatsappOutcome: text('whatsapp_outcome'),
    settledAt: timestamp('settled_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('reminders_doctor_day_uq').on(t.doctorId, t.readingDay),
    index('reminders_day_idx').on(t.readingDay),
    check('reminders_status_ck', sql`${t.status} in ('claimed', 'sending', 'sent', 'failed', 'skipped')`),
  ],
);
