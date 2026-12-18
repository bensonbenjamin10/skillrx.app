import { z } from 'zod';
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
});
export type NudgeKindReport = z.infer<typeof NudgeKindReport>;

export const NudgeReport = z.object({
  from: z.iso.datetime(),
  to: z.iso.datetime(),
  days: z.number().int().positive(),
  kinds: z.array(NudgeKindReport),
});
export type NudgeReport = z.infer<typeof NudgeReport>;

export const engagementRoutes = {
  opened: route({ method: 'POST', path: '/v1/engagement/opens', body: OpenedBody, response: z.null(), auth: true }),
  adminNudgeReport: route({ method: 'GET', path: '/v1/admin/engagement/nudges', query: NudgeReportQuery, response: NudgeReport, admin: true }),
} as const;
