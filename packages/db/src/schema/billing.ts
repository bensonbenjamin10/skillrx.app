import { sql } from 'drizzle-orm';
import { boolean, check, date, index, integer, jsonb, pgSchema, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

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
    /** `read` (the reader) or `listen` (Listen playing, R1-25 P4): both count by the same clock. */
    mode: text('mode').notNull().default('read'),
    /**
     * Where the counted time began (`counted_from` + `counted_seconds` is the cursor after it), so an offline listening
     * span never counts minutes a beat already counted (R1-25 P4 review M1). Null when the beat counted nothing, and
     * for beats kept before this column.
     */
    countedFrom: timestamp('counted_from', { withTimezone: true }),
  },
  (t) => [
    index('meter_beats_day_idx').on(t.dayId),
    index('meter_beats_doctor_counted_idx').on(t.doctorId, t.countedFrom),
    check('meter_beats_seconds_ck', sql`${t.countedSeconds} >= 0 and ${t.countedSeconds} <= ${t.claimedSeconds}`),
    check('meter_beats_mode_ck', sql`${t.mode} in ('read', 'listen')`),
  ],
);

/**
 * Listening done offline and sent later (R1-25 P4), by the app's span id, so a span sent again is counted once. Charged
 * to the reading day that holds `started_at` (on the server's clock). `seconds` is the span as accepted (cut to the
 * time that had passed), `counted_seconds` what it counted after overlaps with the doctor's other spans and the day's
 * allowance. Spans of the taster or of a doctor with a plan are not kept.
 */
export const meterListenSpans = billing.table(
  'meter_listen_spans',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    dayId: uuid('day_id')
      .notNull()
      .references(() => meterDays.id),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    seconds: integer('seconds').notNull(),
    countedSeconds: integer('counted_seconds').notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('meter_listen_spans_doctor_start_idx').on(t.doctorId, t.startedAt),
    index('meter_listen_spans_day_idx').on(t.dayId),
    check('meter_listen_spans_seconds_ck', sql`${t.seconds} > 0 and ${t.seconds} <= 900 and ${t.countedSeconds} >= 0 and ${t.countedSeconds} <= ${t.seconds}`),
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
 * A doctor's plan (R1-09). Unlimited reading while `status` is 'active' or 'cancelled' (cancelled: it will not renew,
 * and stays open to its period's end) and `period_end` is in the future. One row per purchase the store or the gateway
 * names (`source`, `external_ref`): a web order, or a store subscription's original transaction, which its renewals
 * extend. `last_event_at` is the time of the last store event applied, so an older event arriving late changes nothing.
 */
export const entitlements = billing.table(
  'entitlements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** A configured plan id ('monthly', 'yearly'). */
    plan: text('plan').notNull(),
    status: text('status').notNull(),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull().defaultNow(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    /** Who granted it: 'store' (App Store / Google Play via the store port), 'web' (web checkout), 'grant' (support). */
    source: text('source').notNull(),
    /** The purchase it stands for: the web order id, or the store's original transaction id. */
    externalRef: text('external_ref'),
    /**
     * Store plans: which store it was bought in ('app_store', 'play_store'), as the store's events say, so the app can
     * tell the doctor where to cancel it. Null for web and support plans, and for a store plan whose events never said.
     */
    store: text('store'),
    willRenew: boolean('will_renew').notNull().default(false),
    /**
     * Web plans: the day of the month the doctor's queue of plans runs on, so 31 Jan → 28 Feb → 31 Mar (each period is
     * clamped to its month, the anchor is kept). Null for store plans (the store keeps its own).
     */
    anchorDay: integer('anchor_day'),
    lastEventAt: timestamp('last_event_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('entitlements_doctor_idx').on(t.doctorId, t.periodEnd),
    uniqueIndex('entitlements_source_ref_uq').on(t.source, t.externalRef),
    check('entitlements_status_ck', sql`${t.status} in ('active', 'cancelled', 'expired', 'refunded')`),
    check('entitlements_source_ck', sql`${t.source} in ('store', 'web', 'grant')`),
    check('entitlements_store_ck', sql`${t.store} is null or ${t.store} in ('app_store', 'play_store')`),
    check('entitlements_anchor_ck', sql`${t.anchorDay} is null or ${t.anchorDay} between 1 and 31`),
  ],
);

/**
 * A web checkout: the gateway order the server created for one doctor and one plan, at the plan's price. Granted once:
 * the first signed proof of payment (the checkout's result or the gateway's webhook) moves it to 'paid' and writes the
 * entitlement in the same transaction; any later proof finds it paid and changes nothing.
 */
export const checkouts = billing.table(
  'checkouts',
  {
    orderId: text('order_id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    plan: text('plan').notNull(),
    amountPaise: integer('amount_paise').notNull(),
    currency: text('currency').notNull(),
    provider: text('provider').notNull(),
    status: text('status').notNull().default('open'),
    paymentId: text('payment_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('checkouts_doctor_idx').on(t.doctorId, t.createdAt),
    uniqueIndex('checkouts_payment_uq').on(t.paymentId),
    check('checkouts_status_ck', sql`${t.status} in ('open', 'pending', 'paid', 'failed', 'refunded')`),
    check('checkouts_amount_ck', sql`${t.amountPaise} > 0`),
  ],
);

/**
 * Every webhook event received from the payment gateway or the store, once per (provider, event id): a redelivery is
 * recorded once and applied once. `outcome` says what it did ('granted', 'extended', 'ignored', ...). `payload` is
 * not the vendor's body: it holds the few fields the adapter keeps (ids, amounts, times, statuses), never a person's
 * contact, email, payment instrument, app user ids or attributes, because this record outlives the doctor's account.
 */
export const paymentEvents = billing.table(
  'payment_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    provider: text('provider').notNull(),
    eventId: text('event_id').notNull(),
    type: text('type').notNull(),
    doctorId: uuid('doctor_id'),
    ref: text('ref'),
    outcome: text('outcome').notNull(),
    payload: jsonb('payload').notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('payment_events_provider_event_uq').on(t.provider, t.eventId), index('payment_events_ref_idx').on(t.ref)],
);

/**
 * An admin's grant of a plan, or the end of one, with who did it, when and why (R1-185): billing's own admin audit,
 * written in the transaction that writes the entitlement. `entitlement_id` is the grant's row in `entitlements`
 * (source 'grant'); a revoke writes one row per grant it ended. `reason` is the admin's words, so the doctor's rows go
 * with their account (the eraser); the entitlement itself stays, as every plan does.
 */
export const grantAudit = billing.table(
  'grant_audit',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    action: text('action').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    adminId: uuid('admin_id').notNull(),
    entitlementId: uuid('entitlement_id').notNull(),
    plan: text('plan').notNull(),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    reason: text('reason').notNull(),
    traceId: text('trace_id').notNull(),
  },
  (t) => [index('grant_audit_doctor_idx').on(t.doctorId, t.at), check('grant_audit_action_ck', sql`${t.action} in ('grant', 'revoke')`)],
);
