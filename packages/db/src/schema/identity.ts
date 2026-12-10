import { pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** The identity context owns this schema. No other context reads these tables (CLAUDE.md §2). */
export const identity = pgSchema('identity');

/** A doctor is created by phone sign-up (spine step 2). Phone is E.164 and unique. */
export const doctors = identity.table('doctors', {
  id: uuid('id').primaryKey().defaultRandom(),
  phoneE164: text('phone_e164').notNull().unique(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
