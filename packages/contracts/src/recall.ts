import { z } from 'zod';
import { ContentId, ReadSpan, Slug } from './content-blocks';
import { OptionKey } from './content-document';
import { route } from './route';

/**
 * Cards and daily recall (canon 07 part 7, R1-07). Cards are made by the server, never by the app: from a finished
 * topic's pearls, mnemonics, traps and the cards written into its note, and at once from a counted answer that was
 * wrong or a guess. Each day starts with a short recall of the cards due. Recall is free: it never uses the meter.
 */

/**
 * How the doctor rated a card: `forgot` (back at the end of today's recall: the first and second `forgot` in a session
 * each re-queue it, a third does not), `hard` (tomorrow), `gotIt` (the interval grows).
 */
export const RecallRating = z.enum(['forgot', 'hard', 'gotIt']);
export type RecallRating = z.infer<typeof RecallRating>;

/**
 * Where the answer was given. Recall is a server-side session any channel can deliver (canon 07, Recall on WhatsApp).
 * The app's route records `app` only; `whatsapp` is set by the server's WhatsApp adapter (later), never by a client.
 */
export const RecallChannel = z.enum(['app', 'whatsapp']);
export type RecallChannel = z.infer<typeof RecallChannel>;

/**
 * Why the card exists, strongest first: `sureWrong` a confident answer that was wrong, `missed` a guess that was
 * wrong, `guessed` a guess that was right, `note` a pearl, mnemonic, trap or written card of a finished topic.
 */
export const CardOrigin = z.enum(['sureWrong', 'missed', 'guessed', 'note']);
export type CardOrigin = z.infer<typeof CardOrigin>;

/** One card to recall: a prompt (`front`) and what to remember (`back`), as rich text. */
export const RecallCard = z.object({
  id: z.uuid(),
  topicSlug: Slug,
  topicTitle: z.string(),
  origin: CardOrigin,
  /** What the card was made from: a block of the note, a card written into it, or a question the doctor answered. */
  source: z.object({ kind: z.enum(['block', 'card', 'question']), id: ContentId }),
  /** The block type a block card came from (pearl, mnemonic, trap), else null. */
  blockType: z.string().nullable(),
  /** A card saved from a concept's peek (R1-20b): its slug. Its `source` is { kind: 'card', id: <slug> }. */
  concept: Slug.optional(),
  front: z.array(ReadSpan),
  back: z.array(ReadSpan),
  /** A question card: the option the doctor picked, its text, and whether they were sure. Null otherwise. */
  youPicked: z.object({ option: OptionKey, text: z.array(ReadSpan), sure: z.boolean() }).nullable(),
  /** Days until the card comes back if the doctor rates it `gotIt` now (the next rung: 3, 7, 16 or 35), for "Got it · in 3 days". */
  gotItInDays: z.number().int().positive(),
});
export type RecallCard = z.infer<typeof RecallCard>;

/**
 * Today's recall, one session per doctor and reading day (a day starts at 4 am in the doctor's zone, as the meter's).
 * `sessionId` is stable for the day (null when nothing is due); `cards` are the ones still to rate, in order (a card
 * rated `forgot` is appended to the end again, at most twice per session). Only cards that can be asked count: a card
 * of a withdrawn topic, a suspended card and a retired card are held back (not in `cards`, `total` or `minutes`).
 * `answered` counts the ratings given in the session; `total` is `answered` plus the cards still to rate. `rated` lists
 * those ratings, oldest first, so a screen opened mid-session (a reload, another device) can count the whole session.
 */
export const RecallRated = z.object({ answerId: z.uuid(), cardId: z.uuid(), rating: RecallRating });
export type RecallRated = z.infer<typeof RecallRated>;

export const RecallToday = z.object({
  sessionId: z.uuid().nullable(),
  date: z.iso.date(),
  cards: z.array(RecallCard),
  total: z.number().int().nonnegative(),
  answered: z.number().int().nonnegative(),
  /** The ratings recorded in this session, oldest first (`answered` of them). */
  rated: z.array(RecallRated),
  /** Minutes for the cards still to rate (about 20 seconds a card). */
  minutes: z.number().int().nonnegative(),
});
export type RecallToday = z.infer<typeof RecallToday>;

/**
 * A rating. `answerId` is made by the client (a uuid), so a retry or a late WhatsApp reply is recorded once. `channel`
 * may be left out; the app's route refuses `whatsapp` (400) and records `app`. A card held back (topic withdrawn,
 * suspended, retired) is 409 `CARD_HELD_BACK`.
 */
export const PostRecallAnswerBody = z
  .object({ sessionId: z.uuid(), cardId: z.uuid(), rating: RecallRating, answerId: z.uuid(), channel: RecallChannel.optional() })
  .strict();
export type PostRecallAnswerBody = z.infer<typeof PostRecallAnswerBody>;

/** The rating as recorded: when the card is due next (the doctor's date), and whether it comes back in this session. */
export const RecallAnswerResponse = z.object({
  answer: z.object({ cardId: z.uuid(), rating: RecallRating, channel: RecallChannel, answeredAt: z.iso.datetime() }),
  dueOn: z.iso.date(),
  again: z.boolean(),
  /** Cards still to rate in this session after this one (held-back cards not counted). */
  remaining: z.number().int().nonnegative(),
  /**
   * False when nothing was recorded: a late rating of an earlier day's session (a WhatsApp reply the next morning) for
   * a card already rated today or waiting in today's session. Then `dueOn` is the card's as it stands.
   */
  recorded: z.boolean(),
});
export type RecallAnswerResponse = z.infer<typeof RecallAnswerResponse>;

/**
 * How many cards the doctor has (retired ones aside; held-back ones included), and how many can be asked today: due,
 * not suspended, of a live topic ("cards made" on the first win and Today).
 */
export const CardCountResponse = z.object({ total: z.number().int().nonnegative(), dueToday: z.number().int().nonnegative() });
export type CardCountResponse = z.infer<typeof CardCountResponse>;

/** The doctor sets a card aside, or takes it back: a suspended card is never asked until it is unsuspended. */
export const CardSuspendResponse = z.object({ id: z.uuid(), suspended: z.boolean(), dueOn: z.iso.date() });
export type CardSuspendResponse = z.infer<typeof CardSuspendResponse>;
const CardParams = z.object({ id: z.uuid() }).strict();

/**
 * The doctor reports a card (board "Recall, revision 2": ⋯ → Report this card): something in it looks wrong. `reason`
 * is optional free text. The report records the topic's LIVE version and whether the doctor saw the live note's faces
 * or those pinned when the card was made. One report per doctor, card and live version: a second report of the same
 * card returns the first (`created` false) until the topic is republished. At most {@link CARD_REPORTS_PER_DAY} new
 * reports per doctor in 24 hours, then 429 `RATE_LIMITED`. A report never changes the card or the session; the doctor
 * can set the card aside as well.
 */
export const CARD_REPORTS_PER_DAY = 20;
export const CardReportBody = z.object({ reason: z.string().trim().min(1).max(500).optional() }).strict();
export type CardReportBody = z.infer<typeof CardReportBody>;
export const CardReportResponse = z.object({ id: z.uuid(), cardId: z.uuid(), reportedAt: z.iso.datetime(), created: z.boolean() });
export type CardReportResponse = z.infer<typeof CardReportResponse>;

/**
 * Reports for reviewers (`GET /v1/admin/card-reports?limit=`, admin only; the ops connector's `list_card_reports`):
 * grouped by what was reported (topic, live version, source block), newest first, with how many reports and how many
 * doctors, which faces they saw, their reasons (distinct, newest first, at most {@link CARD_REPORT_REASONS}) and the
 * latest time. Never a doctor's id or phone. `limit` groups, default 50, at most 200.
 */
export const CARD_REPORT_REASONS = 20;
export const CardReportsQuery = z.object({ limit: z.coerce.number().int().min(1).max(200).optional() }).strict();
export type CardReportsQuery = z.infer<typeof CardReportsQuery>;
export const CardReportGroup = z.object({
  topicSlug: z.string(),
  topicVersion: z.number().int(),
  /** `concept`: a card she saved from a concept's peek (R1-20b); admin only, so the new value is safe here. */
  sourceKind: z.enum(['block', 'card', 'question', 'concept']),
  sourceId: z.string(),
  reports: z.number().int().min(1),
  doctors: z.number().int().min(1),
  shown: z.array(z.enum(['live', 'pinned'])),
  reasons: z.array(z.string()).max(CARD_REPORT_REASONS),
  latestAt: z.iso.datetime(),
});
export type CardReportGroup = z.infer<typeof CardReportGroup>;
export const CardReportList = z.object({ groups: z.array(CardReportGroup) });
export type CardReportList = z.infer<typeof CardReportList>;

export const recallRoutes = {
  today: route({ method: 'GET', path: '/v1/recall/today', response: RecallToday, auth: true }),
  answer: route({ method: 'POST', path: '/v1/recall/answers', body: PostRecallAnswerBody, response: RecallAnswerResponse, auth: true }),
  cardCount: route({ method: 'GET', path: '/v1/cards/count', response: CardCountResponse, auth: true }),
  suspendCard: route({ method: 'POST', path: '/v1/cards/:id/suspend', params: CardParams, response: CardSuspendResponse, auth: true }),
  unsuspendCard: route({ method: 'POST', path: '/v1/cards/:id/unsuspend', params: CardParams, response: CardSuspendResponse, auth: true }),
  reportCard: route({ method: 'POST', path: '/v1/cards/:id/report', params: CardParams, body: CardReportBody, response: CardReportResponse, auth: true }),
  cardReports: route({ method: 'GET', path: '/v1/admin/card-reports', response: CardReportList, admin: true }),
} as const;
