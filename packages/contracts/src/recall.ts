import { z } from 'zod';
import { ContentId, Slug, Span } from './content-blocks';
import { OptionKey } from './content-document';
import { route } from './route';

/**
 * Cards and daily recall (canon 07 part 7, R1-07). Cards are made by the server, never by the app: from a finished
 * topic's pearls, mnemonics, traps and the cards written into its note, and at once from a counted answer that was
 * wrong or a guess. Each day starts with a short recall of the cards due. Recall is free: it never uses the meter.
 */

/** How the doctor rated a card: `forgot` (back at the end of today's recall), `hard` (tomorrow), `gotIt` (the interval grows). */
export const RecallRating = z.enum(['forgot', 'hard', 'gotIt']);
export type RecallRating = z.infer<typeof RecallRating>;

/** Where the answer was given. Recall is a server-side session any channel can deliver (canon 07, Recall on WhatsApp). */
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
  front: z.array(Span),
  back: z.array(Span),
  /** A question card: the option the doctor picked, its text, and whether they were sure. Null otherwise. */
  youPicked: z.object({ option: OptionKey, text: z.array(Span), sure: z.boolean() }).nullable(),
});
export type RecallCard = z.infer<typeof RecallCard>;

/**
 * Today's recall, one session per doctor and reading day (a day starts at 6 am in the doctor's zone, as the meter's).
 * `sessionId` is stable for the day (null when nothing is due); `cards` are the ones still to rate, in order (a card
 * rated `forgot` comes back once more at the end). `total` counts the session's turns, `answered` those rated.
 */
export const RecallToday = z.object({
  sessionId: z.uuid().nullable(),
  date: z.iso.date(),
  cards: z.array(RecallCard),
  total: z.number().int().nonnegative(),
  answered: z.number().int().nonnegative(),
  /** Minutes for the cards still to rate (about 20 seconds a card). */
  minutes: z.number().int().nonnegative(),
});
export type RecallToday = z.infer<typeof RecallToday>;

/** A rating. `answerId` is made by the client (a uuid), so a retry or a late WhatsApp reply is recorded once. */
export const PostRecallAnswerBody = z
  .object({ sessionId: z.uuid(), cardId: z.uuid(), rating: RecallRating, answerId: z.uuid(), channel: RecallChannel })
  .strict();
export type PostRecallAnswerBody = z.infer<typeof PostRecallAnswerBody>;

/** The rating as recorded: when the card is due next (the doctor's date), and whether it comes back in this session. */
export const RecallAnswerResponse = z.object({
  answer: z.object({ cardId: z.uuid(), rating: RecallRating, channel: RecallChannel, answeredAt: z.iso.datetime() }),
  dueOn: z.iso.date(),
  again: z.boolean(),
  /** Cards still to rate in this session after this one. */
  remaining: z.number().int().nonnegative(),
});
export type RecallAnswerResponse = z.infer<typeof RecallAnswerResponse>;

/** How many cards the doctor has, and how many are due today ("cards made" on the first win and Today). */
export const CardCountResponse = z.object({ total: z.number().int().nonnegative(), dueToday: z.number().int().nonnegative() });
export type CardCountResponse = z.infer<typeof CardCountResponse>;

export const recallRoutes = {
  today: route({ method: 'GET', path: '/v1/recall/today', response: RecallToday, auth: true }),
  answer: route({ method: 'POST', path: '/v1/recall/answers', body: PostRecallAnswerBody, response: RecallAnswerResponse, auth: true }),
  cardCount: route({ method: 'GET', path: '/v1/cards/count', response: CardCountResponse, auth: true }),
} as const;
