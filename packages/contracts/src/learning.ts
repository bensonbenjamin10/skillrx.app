import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { OptionKey } from './content-document';
import { ConceptStanding } from './concepts';
import { ListeningResume, listenPlaceRoute } from './learning-listen';
import { LessonRun, LessonRunParams, LessonRunResponse, PutLessonRunBody } from './lesson-run';
import { OthersAnswered } from './others';
import { route } from './route';

/** Where an answer was given: the optional warm-up strip at the top of a topic, or the note (an in-note question or a case step). */
export const AttemptPhase = z.enum(['warmup', 'note']);
export type AttemptPhase = z.infer<typeof AttemptPhase>;

/**
 * Sure / Guess, chosen before the reveal on a tap (canon 07). A spoken answer in Listen is not asked: `unasked`
 * (R1-25 P5, ADR-0028). An unasked miss makes a plain miss card, never a confident one; an unasked right answer makes no
 * guess card.
 */
export const Confidence = z.enum(['sure', 'guess', 'unasked']);
export type Confidence = z.infer<typeof Confidence>;

/** How an answer was given: a tap on screen, or spoken to a check in Listen (the device's recogniser; the server never hears audio). */
export const AnswerSource = z.enum(['tap', 'voice']);
export type AnswerSource = z.infer<typeof AnswerSource>;

/**
 * A quiet margin mark beside the block a question teaches (canon 07 part 4): `knew` (teal tick) or `missed` (amber
 * dot). Derived by the server from the doctor's counted answers; the latest counted answer on a block decides it.
 */
export const BlockMark = z.object({ blockId: ContentId, mark: z.enum(['knew', 'missed']) });
export type BlockMark = z.infer<typeof BlockMark>;

/** Where the doctor is in a note: the block at the top of their screen, and when a device saw it there (server time). */
export const ReadingPosition = z.object({ blockId: ContentId, version: z.number().int().positive(), at: z.iso.datetime() });
export type ReadingPosition = z.infer<typeof ReadingPosition>;

/** An answer as the server recorded and graded it. `counted`: the first answer to this question in this phase. */
export const RecordedAttempt = z.object({
  questionId: ContentId,
  phase: AttemptPhase,
  chosen: OptionKey,
  confidence: Confidence,
  /** Tap or voice (R1-25 P5); a server before it sends none, read as a tap. */
  source: AnswerSource.default('tap'),
  correct: z.boolean(),
  counted: z.boolean(),
  answeredAt: z.iso.datetime(),
});
export type RecordedAttempt = z.infer<typeof RecordedAttempt>;

/**
 * A doctor's state in one topic. `attempts`: the counted answers, one per question and phase, of the questions still
 * in the live version (from any version: a republish keeps them).
 * `misses`: wrong answers per question, counted and practice, every version (feeds "Still confused?" after two).
 */
export const TopicLearningState = z.object({
  slug: Slug,
  version: z.number().int().positive(),
  position: ReadingPosition.nullable(),
  attempts: z.array(RecordedAttempt),
  marks: z.array(BlockMark),
  misses: z.record(z.string(), z.number().int().positive()),
  /** When the doctor finished this topic (Finish at the end of the note); null until then. */
  completedAt: z.iso.datetime().nullable(),
  /**
   * The furthest block the server holds as reached in the live version (never moves back on a scroll up; null if none).
   * At the meter's limit the reader opens the note up to the later of this and the meter's `stopBlockId`, the same
   * rule the server applies to saves and answers.
   */
  furthestBlockId: ContentId.nullable(),
  /**
   * A missed warm-up question always comes back after the block that teaches it (canon 07 part 4, rule L9): each
   * warm-up question the doctor missed and has not yet answered in the note, with the block it returns after (the last
   * of the blocks it teaches, in reading order) and the block that asks it again after that one: a question block or a
   * case block with a step for it (the import contract requires one; null only on a version imported before it did).
   */
  warmupReturns: z.array(z.object({ questionId: ContentId, returnAfterBlockId: ContentId, inNoteBlockId: ContentId.nullable() })),
  /** The doctor's runs through this note's active lessons (ADR-0012 §3), one per lesson they started. */
  lessons: z.array(LessonRun).default([]),
  /** Her standing on each concept of the note read's `concepts` (R1-20b); left out until then and by older servers. */
  concepts: z.array(ConceptStanding).optional(),
  /** Where listening stopped, for "Resume listening from <section>" (R1-25 P5); null when none. */
  listening: ListeningResume.nullable().default(null),
  /** How others answered each question she has answered in the note (R1-271), by question id; a question with too few answers is left out. */
  others: z.record(z.string(), OthersAnswered).optional(),
  /** The questions she has reported in the live version (R1-271). */
  reported: z.array(ContentId).optional(),
});
export type TopicLearningState = z.infer<typeof TopicLearningState>;

/**
 * Save where the doctor is. `at`: when the device saw this block; `sentAt`: the device's clock as it sends this save.
 * The server moves `at` by that device's skew (its now minus `sentAt`), so devices with wrong clocks compare in real
 * time; an `at` older than the stored one then changes nothing.
 */
export const PutPositionBody = z.object({ blockId: ContentId, at: z.iso.datetime(), sentAt: z.iso.datetime() }).strict();
export type PutPositionBody = z.infer<typeof PutPositionBody>;
/** The position as stored after the save (the newest any device sent), and the furthest block reached after it. */
export const PositionResponse = z.object({ position: ReadingPosition, furthestBlockId: ContentId.nullable() });
export type PositionResponse = z.infer<typeof PositionResponse>;

/**
 * An answer. `attemptId` is made by the app (a uuid), so a retry or a later sync is recorded once. There is no verdict
 * in the body: the server grades the answer against the live version. `answeredAt`: when it was answered, if it is
 * being synced later (default now).
 *
 * `source` (default `tap`): `voice` is a check answered aloud in Listen, sent only after the app repeated the option
 * back and the doctor confirmed it. A spoken answer is not asked Sure / Guess, so `voice` comes with `unasked` and a tap
 * with `sure` or `guess`; anything else is 400. A spoken answer counts exactly like a tap (same grading, first answer
 * counts, same meter charge and 402); it must be in phase `note`, to a check of the note's Listen script.
 */
export const PostAttemptBody = z
  .object({
    attemptId: z.uuid(),
    questionId: ContentId,
    phase: AttemptPhase,
    chosen: OptionKey,
    confidence: Confidence,
    source: AnswerSource.optional(),
    answeredAt: z.iso.datetime().optional(),
  })
  .strict()
  .superRefine((b, ctx) => {
    if ((b.source === 'voice') !== (b.confidence === 'unasked'))
      ctx.addIssue({ code: 'custom', path: ['confidence'], message: b.source === 'voice' ? 'a spoken answer is not asked: confidence is unasked' : 'a tap asks Sure or Guess' });
    if (b.source === 'voice' && b.phase !== 'note') ctx.addIssue({ code: 'custom', path: ['phase'], message: 'a spoken answer is to a check in the note' });
  });
export type PostAttemptBody = z.infer<typeof PostAttemptBody>;

/**
 * The server's verdict, the answer, and the marks and misses as they stand after it. A replayed `attemptId` gets the
 * verdict and answer it was first graded with, even if its question has since left the note.
 */
export const AttemptResponse = z.object({
  attempt: RecordedAttempt,
  correctOption: OptionKey,
  marks: z.array(BlockMark),
  misses: z.number().int().nonnegative(),
  /** How others answered it (R1-271), for an answer in the note; left out when too few have, or it could not be read. */
  others: OthersAnswered.optional(),
});
export type AttemptResponse = z.infer<typeof AttemptResponse>;

/**
 * The doctor reached the end of the note and tapped Finish. The server finishes a topic only for a doctor whose saved
 * reading position is at the end of the note (one of its last two blocks, at any depth): the app saves the last block
 * first; or whose listen place in the live version is finished (R1-25 P5: listening to the end counts as reading it).
 * Otherwise 409 TOPIC_NOT_READ. `readingSeconds`: how long the note was open in front of
 * them in this sitting, as the app counted it (capped at 4 hours); it only makes the planner's estimates personal. The
 * app sends it only for a sitting that began at the note's start: the last sitting of a note read in pieces is left
 * out, or the planner would take the doctor for a far faster reader than they are.
 * Finishing again changes nothing and returns the first finish.
 */
export const CompleteTopicBody = z.object({ readingSeconds: z.number().int().min(0).max(14_400).optional() }).strict();
export type CompleteTopicBody = z.infer<typeof CompleteTopicBody>;

/** What the doctor did in the note, for the first win (spine step 9). All counted by the server. */
export const TopicSummary = z.object({
  /** The note's sections: its top-level headings, the same list the reader shows as "In this note" ("5 sections read"). */
  sections: z.number().int().nonnegative(),
  /**
   * @deprecated Kept for builds before the section count (round 3): they read this field and do not parse the response,
   * so it is still sent, holding the same number as `sections`. New code reads `sections`.
   */
  blocksRead: z.number().int().nonnegative(),
  /** Quick checks in the note, how many the doctor answered (first answers) and how many of those were right. */
  checks: z.number().int().nonnegative(),
  checksAnswered: z.number().int().nonnegative(),
  checksRight: z.number().int().nonnegative(),
});
export type TopicSummary = z.infer<typeof TopicSummary>;

export const CompletionResponse = z.object({
  completedAt: z.iso.datetime(),
  /**
   * True only when this call recorded the finish and it is the first topic the doctor ever finished: the app shows the
   * first win. A repeat Finish, or a finish after others, is false.
   */
  firstFinish: z.boolean(),
  summary: TopicSummary,
});
export type CompletionResponse = z.infer<typeof CompletionResponse>;

/** What the doctor did in a topic, for the first win to show without finishing anything. `completedAt` null: not finished. */
export const TopicSummaryResponse = z.object({ completedAt: z.iso.datetime().nullable(), summary: TopicSummary });
export type TopicSummaryResponse = z.infer<typeof TopicSummaryResponse>;

const SlugOnly = z.object({ slug: Slug }).strict();

export const learningRoutes = {
  topicState: route({ method: 'GET', path: '/v1/learning/topics/:slug/state', params: SlugOnly, response: TopicLearningState, auth: true }),
  putPosition: route({ method: 'PUT', path: '/v1/learning/topics/:slug/position', params: SlugOnly, body: PutPositionBody, response: PositionResponse, auth: true }),
  postAttempt: route({ method: 'POST', path: '/v1/learning/topics/:slug/attempts', params: SlugOnly, body: PostAttemptBody, response: AttemptResponse, auth: true }),
  topicSummary: route({ method: 'GET', path: '/v1/learning/topics/:slug/summary', params: SlugOnly, response: TopicSummaryResponse, auth: true }),
  putLessonRun: route({ method: 'PUT', path: '/v1/learning/topics/:slug/lessons/:blockId', params: LessonRunParams, body: PutLessonRunBody, response: LessonRunResponse, auth: true }),
  putListenPlace: listenPlaceRoute,
  completeTopic: route({ method: 'POST', path: '/v1/learning/topics/:slug/complete', params: SlugOnly, body: CompleteTopicBody, response: CompletionResponse, auth: true }),
} as const;
