import { sql } from 'drizzle-orm';
import { check, index, pgSchema, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** The messaging context owns this schema: the addresses Rx can reach a doctor at. No other context reads it. */
export const messaging = pgSchema('messaging');

/**
 * A device that can receive push notifications: the doctor allowed them after their first win (spine step 9). One
 * row per push token. A token belongs to one installed app, so when another doctor signs in on that phone the row
 * moves to them. `doctor_id` is identity's id, carried without a foreign key. Sending is a later item.
 */
export const pushDevices = messaging.table(
  'push_devices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    /** 'ios' or 'android'. */
    platform: text('platform').notNull(),
    /** The push service's address for this app install (an Expo push token). */
    token: text('token').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('push_devices_token_uq').on(t.token),
    index('push_devices_doctor_idx').on(t.doctorId),
    check('push_devices_platform_ck', sql`${t.platform} in ('ios', 'android')`),
  ],
);
