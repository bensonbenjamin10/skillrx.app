import { z } from 'zod';
import { RecallRating } from './recall';
import { route } from './route';

/**
 * Rx in recall (board "Recall, revision 2", R1-26). Trying first is optional: Show answer works without Rx. A typed
 * answer is checked by Rx only against the card's answer and its source block: right / close / not yet, one line, the
 * page, and a suggested rating; the doctor's own tap is the rating recorded (POST /v1/recall/answers). Free like recall:
 * no reading minutes. When Rx is slow or down, `check` is null and the app shows the answer with "Rx couldn't check
 * this one".
 */
export const RxVerdict = z.enum(['right', 'close', 'notYet']);
export type RxVerdict = z.infer<typeof RxVerdict>;

/**
 * `checkId` is made by the app (a uuid), so a retry is checked once and answers the same. `angle`: the doctor answered
 * the card's new angle. At most {@link RECALL_CHECKS_PER_DAY} checks a day, then 429 `RATE_LIMITED`. A card held back is
 * 409 `CARD_HELD_BACK`; a card not in the session is 409 `CONFLICT`.
 */
export const RECALL_CHECKS_PER_DAY = 200;
export const RecallCheckBody = z
  .object({ checkId: z.uuid(), sessionId: z.uuid(), answer: z.string().trim().min(1).max(300), angle: z.boolean().optional() })
  .strict();
export type RecallCheckBody = z.infer<typeof RecallCheckBody>;

export const RecallCheck = z.object({
  verdict: RxVerdict,
  /** Rx's one line ("Not quite: the link is the colon, not the stomach."). */
  line: z.string(),
  /** The rating Rx suggests (right → gotIt, close → hard, not yet → forgot). The doctor decides. */
  suggested: RecallRating,
  /** "Why it slips for you": only from the doctor's own earlier misses on this card; null without them. */
  whySlips: z.string().nullable(),
  /** The source block's page ("p.1045"), or null. */
  page: z.string().nullable(),
});
export type RecallCheck = z.infer<typeof RecallCheck>;
export const RecallCheckResponse = z.object({ checkId: z.uuid(), check: RecallCheck.nullable() });
export type RecallCheckResponse = z.infer<typeof RecallCheckResponse>;

/**
 * A new angle for a card that came back after Forgot in this session, or a confident miss: Rx rewrites the question
 * from the same block; the answer is the card's own. Made once per card and topic version, then the same one. Null
 * when the card has none to give (not eligible, or Rx is slow or down): the app shows the card as it is.
 */
export const RecallAngleBody = z.object({ sessionId: z.uuid() }).strict();
export type RecallAngleBody = z.infer<typeof RecallAngleBody>;
export const RecallAngleResponse = z.object({ angle: z.object({ stem: z.string(), page: z.string().nullable() }).nullable() });
export type RecallAngleResponse = z.infer<typeof RecallAngleResponse>;

/**
 * Rx's read of today's slips for the done screen: one sentence on what the slips share (null with no slips or when Rx
 * is slow or down) and the blocks to re-read with their page (the source blocks of the cards the doctor rated Forgot or
 * Hard, at most 3; from the server, not the model). Cards set aside are left out.
 */
export const RecallSessionRxResponse = z.object({
  line: z.string().nullable(),
  reread: z.array(z.object({ topicSlug: z.string(), topicTitle: z.string(), blockId: z.string(), page: z.string().nullable() })).max(3),
});
export type RecallSessionRxResponse = z.infer<typeof RecallSessionRxResponse>;

const Id = z.object({ id: z.uuid() }).strict();

export const recallRxRoutes = {
  check: route({ method: 'POST', path: '/v1/cards/:id/check', params: Id, body: RecallCheckBody, response: RecallCheckResponse, auth: true }),
  angle: route({ method: 'POST', path: '/v1/cards/:id/angle', params: Id, body: RecallAngleBody, response: RecallAngleResponse, auth: true }),
  sessionRx: route({ method: 'GET', path: '/v1/recall/sessions/:id/rx', params: Id, response: RecallSessionRxResponse, auth: true }),
} as const;
