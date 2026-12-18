import { sql } from 'drizzle-orm';
import { boolean, check, date, index, integer, pgSchema, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** The engagement context owns this schema: Rx's daily reminder and nudges, and the website's waitlist. No other context reads it. */
export const engagement = pgSchema('engagement');

/**
 * One row per doctor and reading day on which Rx's daily reminder came due (spine step 9). The row is claimed (inserted
 * on conflict do nothing) before any vendor is called, so two replicas, two ticks or a restart never send twice: the
 * unique key is the doctor's reading day. Its outcome is written after: `sent` (at least one channel took it), `failed`
 * (every channel tried refused), `skipped` (nothing to do today, or no channel to reach them by). `sending` is set just
 * before the first vendor call: a row left `sending` (the process died mid-send) is never retried, since a vendor may
 * have taken it (a missed reminder beats a doubled one). A row left `claimed` never reached a vendor, so a later tick
 * may claim it again once it is stale (ADR-0006). `doctor_id` is identity's id, without a foreign key.
 *
 * Every nudge shares this row (R1-211): `kind` says which went that day (the daily reminder; comeback and wins from
 * R1-213), so the unique key is also the "one message a day" rule. The row's `id` is the message id every link
 * carries (push `data.m`, the WhatsApp link's `?m=`); `opened_at` is set the first time the doctor opens the app from it,
 * and `studied_at` when she studied within 6 hours of it.
 */
export const reminders = engagement.table(
  'reminders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** The doctor's reading day (contracts `readingDate`: it turns at 4 am in their zone). */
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
    /** Which nudge the row is: 'reminder' (R1-13), 'comeback' or 'win' (R1-213). */
    kind: text('kind').notNull().default('reminder'),
    /** The first time the doctor opened the app from this message's link (push tap, WhatsApp link); null: not yet. */
    openedAt: timestamp('opened_at', { withTimezone: true }),
    /**
     * The doctor's first study moment seen within 6 hours after the message went (read, listened, answered or rated a
     * card), stamped by the tick while that window is open; null: none seen. The report's "studied within 6 hours".
     */
    studiedAt: timestamp('studied_at', { withTimezone: true }),
    /**
     * What the provider later said happened (R1-211 part 2, messaging's receipts): DELIVERED when any device or the
     * WhatsApp number got it, else the first typed failure (NO_RECEIPT when Expo never answered); null: not known yet.
     */
    pushReceipt: text('push_receipt'),
    whatsappReceipt: text('whatsapp_receipt'),
  },
  (t) => [
    uniqueIndex('reminders_doctor_day_uq').on(t.doctorId, t.readingDay),
    index('reminders_day_idx').on(t.readingDay),
    /** The nudge report reads messages by when they were settled (sent). */
    index('reminders_settled_idx').on(t.settledAt),
    check('reminders_status_ck', sql`${t.status} in ('claimed', 'sending', 'sent', 'failed', 'skipped')`),
    check('reminders_kind_ck', sql`${t.kind} in ('reminder', 'comeback', 'win')`),
  ],
);

/**
 * A doctor's nudge settings beside the reminder (whose time and channels path keeps): a pause, the comeback and wins
 * switches (read from R1-212/213; on until she turns them off), and when she last opened the app (the "7 days away"
 * rule: the reminder stops after 7 days away and comes back once she opens the app). One row per doctor, made on the
 * first write. `doctor_id` is identity's id, without a foreign key.
 */
export const nudgeSettings = engagement.table('nudge_settings', {
  doctorId: uuid('doctor_id').primaryKey(),
  /** Nothing is sent before this moment (Pause for a day or a week); null: not paused. */
  pausedUntil: timestamp('paused_until', { withTimezone: true }),
  comeback: boolean('comeback').notNull().default(true),
  wins: boolean('wins').notNull().default(true),
  /** The last time the signed-in app said it was opened (`POST /v1/engagement/opens`). */
  lastOpenAt: timestamp('last_open_at', { withTimezone: true }),
  /**
   * When she switched each nudge off in Me → Notifications (R1-212), cleared when she switches it on again: the report's
   * "switched off". `whatsapp_stopped_at`: she replied STOP to the WhatsApp reminder (cleared by START or by switching
   * WhatsApp on again).
   */
  reminderOffAt: timestamp('reminder_off_at', { withTimezone: true }),
  comebackOffAt: timestamp('comeback_off_at', { withTimezone: true }),
  winsOffAt: timestamp('wins_off_at', { withTimezone: true }),
  whatsappStoppedAt: timestamp('whatsapp_stopped_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * The website's "Tell me when it opens" list (ADR-0022): one row per phone number and specialty. Not a doctor's row:
 * a visitor with no account typed the number. `phone_key` is a keyed hash of the number (the key is the server's
 * WAITLIST_KEY, fixed, so the same number always finds its row to be taken off); `phone_sealed` is the number itself,
 * encrypted with the same secret (AES-256-GCM), read only to send the one message. `notified_at` is set when that
 * message went; the row is deleted a little after, and every row is deleted 18 months after it was last asked for
 * (joining again renews it), sent or not. The sealed number is bound to its `phone_key`, so it cannot be moved to
 * another row.
 */
export const waitlist = engagement.table(
  'waitlist',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phoneKey: text('phone_key').notNull(),
    phoneSealed: text('phone_sealed').notNull(),
    /** curriculum's specialty id, without a foreign key (the catalogue lives in code). */
    specialtyId: text('specialty_id').notNull(),
    /** The date of the consent wording the visitor ticked (contracts `WaitlistConsentVersion`). */
    consentVersion: date('consent_version', { mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    notifiedAt: timestamp('notified_at', { withTimezone: true }),
  },
  (t) => [uniqueIndex('waitlist_phone_specialty_uq').on(t.phoneKey, t.specialtyId), index('waitlist_specialty_idx').on(t.specialtyId), index('waitlist_created_idx').on(t.createdAt)],
);

/**
 * How many waitlist requests came in an India day: joins per network address (`address`) and in all (`all`), and
 * leaves per address (`leave`, a separate share so a flood of joins never stops a number leaving). The list's
 * only guard against a flood, since the website has no sign-in. `key` is a keyed hash whose key changes every day,
 * never an address; for `all` it is empty. A day's rows are deleted once the day is over.
 */
export const waitlistCounts = engagement.table(
  'waitlist_counts',
  {
    day: date('day').notNull(),
    kind: text('kind').notNull(),
    key: text('key').notNull(),
    count: integer('count').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.kind, t.key] }),
    check('waitlist_counts_kind_ck', sql`${t.kind} in ('address', 'all', 'leave')`),
    check('waitlist_counts_count_ck', sql`${t.count} >= 0`),
  ],
);
