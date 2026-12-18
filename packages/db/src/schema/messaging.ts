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

/**
 * What the providers said happened to each message after they took it (R1-211 part 2): one row per Expo push ticket
 * or Twilio WhatsApp message. `provider_id` is the ticket id or the message SID. `ref` is the caller's message id
 * (engagement's), opaque here. `status` is `accepted` until a receipt or callback settles it: `DELIVERED` (Expo: handed
 * to Apple or Google; Twilio: delivered or read), a typed failure, or `NO_RECEIPT` (no answer in time); `final_at` is
 * then set. `reported_at` is when the settled outcome was handed back to the caller. Every row is deleted 30 days after
 * `sent_at`. `doctor_id` is identity's id, without a foreign key; it is null only for a WhatsApp status that arrived
 * before its message was recorded (filled in when it is).
 */
export const deliveries = messaging.table(
  'deliveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** 'push' or 'whatsapp'. */
    channel: text('channel').notNull(),
    providerId: text('provider_id').notNull(),
    ref: text('ref'),
    doctorId: uuid('doctor_id'),
    /** The push token the ticket was for (a dead one is deleted when its receipt says so); null for WhatsApp. */
    token: text('token'),
    sentAt: timestamp('sent_at', { withTimezone: true }).notNull(),
    status: text('status').notNull().default('accepted'),
    finalAt: timestamp('final_at', { withTimezone: true }),
    reportedAt: timestamp('reported_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('deliveries_provider_uq').on(t.channel, t.providerId),
    /** The messages still waiting for an answer (receipts read, expiry): a small slice of the table. */
    index('deliveries_waiting_idx').on(t.channel, t.sentAt, t.id).where(sql`${t.status} = 'accepted'`),
    index('deliveries_sent_idx').on(t.sentAt),
    index('deliveries_doctor_idx').on(t.doctorId),
    /** Settled rows not yet handed back to the caller. */
    index('deliveries_unreported_idx').on(t.finalAt).where(sql`${t.reportedAt} is null and ${t.finalAt} is not null`),
    check('deliveries_channel_ck', sql`${t.channel} in ('push', 'whatsapp')`),
  ],
);
