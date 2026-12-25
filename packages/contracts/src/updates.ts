import { z } from 'zod';
import { Slug } from './content-blocks';
import { route } from './route';
import { UpdateBlock, UpdateKind, UpdateSource } from './update-doc';
import { Film } from './update-film';
import { UpdateChange } from './update-places';
import { Scene } from './update-scene';

/**
 * Daily updates for a specialty, as doctors read them (ADR-0038): the row on Today, See all, one update, and questions
 * about it. Free to read: the meter is never asked. Everything here was signed off by a doctor.
 */

/** The row on Today and See all read one list: published in this many days, newest first, at most this many. */
export const UPDATES_WINDOW_DAYS = 90;
export const UPDATES_LIST_MAX = 60;
/** Answers of Rx about updates in an India day, a doctor. */
export const UPDATE_ASKS_PER_DAY = 15;
export const UPDATE_QUESTION_MAX = 300;
/** Questions waiting for a reviewing doctor, a doctor: those Rx passed on and those they sent themselves. */
export const UPDATE_QUESTIONS_OPEN_MAX = 5;

const UpdateQuestionWords = z.string().trim().min(5).max(UPDATE_QUESTION_MAX);

export const UpdateCard = z.object({
  slug: Slug,
  kind: UpdateKind,
  india: z.boolean(),
  title: z.string(),
  summary: z.string(),
  source: z.object({ name: z.string(), publishedOn: z.iso.date() }),
  minutes: z.number().int().min(1),
  hero: Scene,
  media: z.enum(['film', 'animation']).nullable(),
  /** When SkillRx published it. */
  publishedAt: z.iso.datetime(),
  saved: z.boolean(),
  /** The doctor opened a version that was corrected after that (ADR-0043). */
  correctedSinceRead: z.boolean().default(false),
});
export type UpdateCard = z.infer<typeof UpdateCard>;

export const UpdateFeed = z.object({
  /** The subject as a heading says it ("Medicine"). */
  subject: z.string(),
  updates: z.array(UpdateCard),
});
export type UpdateFeed = z.infer<typeof UpdateFeed>;

/** A question a doctor asked about an update. The asker is never named: `mine` is only for them. */
export const UpdateQuestion = z.object({
  id: z.uuid(),
  words: z.string(),
  askedAt: z.iso.datetime(),
  mine: z.boolean(),
  answer: z.object({ words: z.string(), by: z.string(), at: z.iso.datetime() }).nullable(),
  /** A reviewing doctor read it and leaves it without an answer. Only its asker is told. */
  closed: z.boolean().default(false),
});
export type UpdateQuestion = z.infer<typeof UpdateQuestion>;

export const UpdateCorrected = z.object({ at: z.iso.datetime(), note: z.string(), changes: z.array(UpdateChange) });
export type UpdateCorrected = z.infer<typeof UpdateCorrected>;

export const UpdateArticle = UpdateCard.extend({
  version: z.number().int().min(1),
  change: z.string(),
  source: UpdateSource,
  /** The doctor who signed it off, as Rx names them, and when. */
  checkedBy: z.string(),
  checkedAt: z.iso.datetime(),
  /** It said something wrong once, and was corrected. */
  corrected: z.boolean(),
  /** Each time it was, newest first: the signing doctor's line on what was wrong, and the words that changed (ADR-0043). */
  corrections: z.array(UpdateCorrected).default([]),
  /**
   * The film it opens with (ADR-0041). `voice` is always null: a page still open from when films had
   * one asks for the field, and a server from then may still send one.
   */
  film: Film.extend({ voice: z.unknown().transform(() => null) }).nullable().default(null),
  blocks: z.array(UpdateBlock),
  /** Live notes only. */
  notes: z.array(z.object({ slug: Slug, title: z.string(), line: z.string() })),
  /** Answered ones, and the doctor's own still waiting; oldest first. */
  questions: z.array(UpdateQuestion),
  next: z.object({ slug: Slug, title: z.string(), sourceName: z.string(), publishedOn: z.iso.date(), minutes: z.number().int() }).nullable(),
});
export type UpdateArticle = z.infer<typeof UpdateArticle>;

export const UpdateParams = z.object({ slug: Slug }).strict();
export const SaveUpdateBody = z.object({ saved: z.boolean() }).strict();
export const SaveUpdateResponse = z.object({ saved: z.boolean() });
export type SaveUpdateResponse = z.infer<typeof SaveUpdateResponse>;

/** `id` is the app's: an ask sent again after a lost reply is counted once. */
export const AskUpdateBody = z.object({ id: z.uuid(), question: UpdateQuestionWords }).strict();
export type AskUpdateBody = z.infer<typeof AskUpdateBody>;
export const AskUpdateResponse = z.object({
  /** `notInUpdate`: neither the update nor its original says, or the answer could not be kept as grounded. */
  state: z.enum(['answer', 'notInUpdate']),
  /** What an answer rests on: the update a doctor signed off, or (also) the original document, which no doctor of ours checked for this answer. */
  from: z.enum(['update', 'original']).default('update'),
  /** `notInUpdate` only: the question now waits for a reviewing doctor under the ask's own id. False: too many of theirs wait already. */
  passedOn: z.boolean().default(false),
  lead: z.string(),
  points: z.array(z.string()),
  left: z.number().int().nonnegative(),
});
export type AskUpdateResponse = z.infer<typeof AskUpdateResponse>;

/** Sent to a reviewing doctor by the asker: Rx's answer did not help, or Rx could not be asked. Sent again with the same id, it is the same question. */
export const PostUpdateQuestionBody = z.object({ id: z.uuid(), words: UpdateQuestionWords }).strict();
export type PostUpdateQuestionBody = z.infer<typeof PostUpdateQuestionBody>;
export const UpdateQuestionParams = z.object({ id: z.uuid() }).strict();
export const UpdateQuestionGone = z.object({ id: z.uuid() });

export const updateRoutes = {
  feed: route({ method: 'GET', path: '/v1/updates', response: UpdateFeed, auth: true }),
  open: route({ method: 'GET', path: '/v1/updates/:slug', params: UpdateParams, response: UpdateArticle, auth: true }),
  save: route({ method: 'PUT', path: '/v1/updates/:slug/saved', params: UpdateParams, body: SaveUpdateBody, response: SaveUpdateResponse, auth: true }),
  ask: route({ method: 'POST', path: '/v1/updates/:slug/ask', params: UpdateParams, body: AskUpdateBody, response: AskUpdateResponse, auth: true }),
  question: route({ method: 'POST', path: '/v1/updates/:slug/questions', params: UpdateParams, body: PostUpdateQuestionBody, response: UpdateQuestion, auth: true }),
  /** Taken back by the doctor who asked, answered or not. */
  takeBack: route({ method: 'DELETE', path: '/v1/update-questions/:id', params: UpdateQuestionParams, response: UpdateQuestionGone, auth: true }),
} as const;
