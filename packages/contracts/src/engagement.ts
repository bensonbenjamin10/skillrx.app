import { z } from 'zod';
import { PutReminderBody, Reminder } from './path';
import { route } from './route';

/**
 * Nudges (R1-211, lean plan of 17 Dec 2026): the daily reminder, and from R1-213 the comeback and wins pushes. Every
 * message carries its id (push `data.m`; the WhatsApp link's `?m=`), so the app can say it was opened from it.
 */

/** The kinds of nudge. At most one goes on a reading day: the reminder first, then a comeback, then a win. */
export const NudgeKind = z.enum(['reminder', 'comeback', 'win']);
export type NudgeKind = z.infer<typeof NudgeKind>;

/**
 * The signed-in app was opened (each start, and each return from the background), and `message` when it was opened
 * from a nudge's link. Opening the app ends a doctor's "away" days (the reminder stops after 7 days away until she
 * opens it). An id that is not hers, or not sent, is ignored: the answer is the same.
 */
export const OpenedBody = z.object({ message: z.uuid().optional() }).strict();
export type OpenedBody = z.infer<typeof OpenedBody>;

/**
 * Me → Notifications (R1-212): the daily reminder (path keeps its time and channels), the comeback and wins switches,
 * a pause, and whether she stopped the WhatsApp reminder by replying STOP.
 */
export const NotificationSettings = z.object({
  reminder: Reminder.nullable(),
  comeback: z.boolean(),
  wins: z.boolean(),
  /** Nothing is sent before this moment; null when not paused (or the pause is over). */
  pausedUntil: z.iso.datetime().nullable(),
  /** She replied STOP to the WhatsApp reminder, so WhatsApp is off until she turns it on here (or replies START). */
  whatsappStopped: z.boolean(),
});
export type NotificationSettings = z.infer<typeof NotificationSettings>;

/** One save of the screen: any of the reminder (set, or `{ off: true }`), comeback and wins. */
export const PutNotificationsBody = z
  .object({ reminder: PutReminderBody.optional(), comeback: z.boolean().optional(), wins: z.boolean().optional() })
  .strict();
export type PutNotificationsBody = z.infer<typeof PutNotificationsBody>;

/** Pause for a day (24 hours) or a week (7 days), from now. Nothing Rx would send comes until then. */
export const PauseBody = z.object({ for: z.enum(['day', 'week']) }).strict();
export type PauseBody = z.infer<typeof PauseBody>;

/** How many days the report covers, counted back from now (1 to 90; 7 when left out). */
export const NudgeReportQuery = z.object({ days: z.coerce.number().int().min(1).max(90).optional() }).strict();
export type NudgeReportQuery = z.infer<typeof NudgeReportQuery>;

/** One kind of nudge over the report's days. Counts are messages, not doctors. */
export const NudgeKindReport = z.object({
  kind: NudgeKind,
  /** Reached at least one channel. */
  sent: z.number().int().nonnegative(),
  /** Of `sent`: taken by the push service, and by WhatsApp. */
  byPush: z.number().int().nonnegative(),
  byWhatsapp: z.number().int().nonnegative(),
  /**
   * Of `byPush`: Expo later said it handed the message to Apple or Google (not proof the phone showed it: a phone that
   * is off, or with notifications turned off, still counts). Known about 15 minutes after sending.
   * Of `byWhatsapp`: WhatsApp said it was delivered to her number (or read). Known within seconds.
   */
  pushDelivered: z.number().int().nonnegative(),
  whatsappDelivered: z.number().int().nonnegative(),
  /** Of `sent`: the doctor opened the app from the message. */
  opened: z.number().int().nonnegative(),
  /** Of `sent`: the doctor read, listened, answered or rated a card within 6 hours after it. */
  studiedWithin6h: z.number().int().nonnegative(),
  /** Of `sent`: went less than 6 hours ago, so `studiedWithin6h` may still grow. */
  recent: z.number().int().nonnegative(),
  /** Every chosen channel refused it. */
  failed: z.number().int().nonnegative(),
  /** Not sent, by reason (NOTHING_TO_DO, AWAY, NO_CHANNEL, ...). */
  skipped: z.record(z.string(), z.number().int().nonnegative()),
  /** Doctors who switched this nudge off in Me → Notifications within the report's days, and have not switched it on since. */
  switchedOff: z.number().int().nonnegative(),
});
export type NudgeKindReport = z.infer<typeof NudgeKindReport>;

export const NudgeReport = z.object({
  from: z.iso.datetime(),
  to: z.iso.datetime(),
  days: z.number().int().positive(),
  kinds: z.array(NudgeKindReport),
  /** Doctors who replied STOP to the WhatsApp reminder within the report's days, and have not turned it on since. */
  whatsappStopped: z.number().int().nonnegative(),
});
export type NudgeReport = z.infer<typeof NudgeReport>;

export const engagementRoutes = {
  opened: route({ method: 'POST', path: '/v1/engagement/opens', body: OpenedBody, response: z.null(), auth: true }),
  notifications: route({ method: 'GET', path: '/v1/engagement/notifications', response: NotificationSettings, auth: true }),
  saveNotifications: route({ method: 'PUT', path: '/v1/engagement/notifications', body: PutNotificationsBody, response: NotificationSettings, auth: true }),
  pause: route({ method: 'POST', path: '/v1/engagement/pause', body: PauseBody, response: NotificationSettings, auth: true }),
  resume: route({ method: 'DELETE', path: '/v1/engagement/pause', response: NotificationSettings, auth: true }),
  adminNudgeReport: route({ method: 'GET', path: '/v1/admin/engagement/nudges', query: NudgeReportQuery, response: NudgeReport, admin: true }),
} as const;
