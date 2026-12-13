import { sql } from 'drizzle-orm';
import { check, date, index, pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** The identity context owns this schema. No other context reads these tables (CLAUDE.md §2). */
export const identity = pgSchema('identity');

/** A doctor is created by phone sign-up (spine step 2). Phone is E.164 and unique. */
export const doctors = identity.table('doctors', {
  id: uuid('id').primaryKey().defaultRandom(),
  phoneE164: text('phone_e164').notNull().unique(),
  displayName: text('display_name'),
  /** Professional credentials ("MD"), set only by an admin; shown after the name where Rx names a reviewer. */
  credentials: text('credentials'),
  /** The terms version the doctor last accepted, and when. Set at every sign-in. */
  termsVersion: text('terms_version'),
  termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Refresh tokens, stored only as a SHA-256 hash. Each works once: refreshing marks it rotated and issues the next
 * in the same family. A rotated token used again means it leaked, so the whole family is revoked.
 */
export const refreshTokens = identity.table(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull().references(() => doctors.id, { onDelete: 'cascade' }),
    familyId: uuid('family_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    rotatedAt: timestamp('rotated_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('refresh_tokens_family_idx').on(t.familyId), index('refresh_tokens_doctor_idx').on(t.doctorId)],
);

/** One row per code sent, for the server's own send limits (per phone, per phone from one source, per client IP). Purged after 30 days. */
export const codeSends = identity.table(
  'code_sends',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phoneE164: text('phone_e164').notNull(),
    ip: text('ip').notNull(),
    channel: text('channel').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('code_sends_phone_idx').on(t.phoneE164, t.createdAt), index('code_sends_ip_idx').on(t.ip, t.createdAt)],
);

/**
 * One row per check of a sign-in code, for the try limits (per phone, per phone from one source, per IP). Recorded as
 * `wrong` before the vendor is asked, so parallel checks cannot pass one count; then settled to the real outcome
 * (`approved`, `expired`), or deleted when the vendor could not be reached. Purged after 30 days, like `code_sends`.
 */
export const codeChecks = identity.table(
  'code_checks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phoneE164: text('phone_e164').notNull(),
    ip: text('ip').notNull(),
    outcome: text('outcome').notNull().default('wrong'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('code_checks_phone_idx').on(t.phoneE164, t.createdAt), index('code_checks_ip_idx').on(t.ip, t.createdAt)],
);

/**
 * A doctor's request to delete their account (R1-43, ADR-0019), one per doctor id. `pending` until `erase_after`
 * (the doctor can still keep the account: the row is then deleted); `erasing` once the doctor's row is gone and the
 * contexts are being erased; `finished` when a second pass, after the last access token has run out, found every
 * context clean. **No foreign key to `doctors` and no phone or name**: the row outlives the account, as the record
 * that the deletion was asked for and done (ids and dates only).
 */
export const erasures = identity.table(
  'erasures',
  {
    doctorId: uuid('doctor_id').primaryKey(),
    /** The app's own id for the ask, so a retry after a lost answer is answered the same. */
    requestId: uuid('request_id').notNull(),
    requestedAt: timestamp('requested_at', { withTimezone: true }).notNull(),
    /** `admin`: asked for the doctor through the admin connector; `admin_id` then says who. */
    requestedBy: text('requested_by').notNull().default('doctor'),
    adminId: uuid('admin_id'),
    /** The date the screens show: the doctor's local date at the ask plus the window. */
    dueOn: date('due_on').notNull(),
    /** No erasure before this: `due_on` at 12:00 UTC, when the day before has ended everywhere. */
    eraseAfter: timestamp('erase_after', { withTimezone: true }).notNull(),
    state: text('state').notNull().default('pending'),
    /** When the doctor's row was deleted. The second pass runs 20 minutes after it. */
    erasingSince: timestamp('erasing_since', { withTimezone: true }),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
  },
  (t) => [
    index('erasures_state_idx').on(t.state, t.eraseAfter),
    check('erasures_state_ck', sql`${t.state} in ('pending', 'erasing', 'finished')`),
    check('erasures_requested_by_ck', sql`${t.requestedBy} in ('doctor', 'admin')`),
  ],
);
