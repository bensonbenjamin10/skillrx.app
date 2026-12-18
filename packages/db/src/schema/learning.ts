import { sql } from 'drizzle-orm';
import { bigserial, boolean, check, date, index, integer, jsonb, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

export { learning };
// The context's second file (this one is at the size budget): saved items and labels. Read through this entry, like every learning table.
export { savedItems, savedLabels } from './learning-saved';
export { highlightBatches, highlights } from './learning-highlights';
export { inkChanges, inkItems, inkRevs, inkStrokes } from './learning-ink';
export { rxDemoCounts } from './learning-demo';
export { sectionNotes } from './learning-notes';
export { listenPlaces, watchLater, watchLaterSpent } from './learning-listen';

/**
 * Where a doctor is in a topic's note: the block at the top of their screen, synced across devices. One row per
 * doctor and topic. `at` is when the device saw that block (the device's clock, never later than the server's), and a
 * save only lands if it is newer than the stored one: last write wins by `at`, so a slow request from an old device
 * cannot move a doctor back. `doctor_id` is identity's id and `topic_slug` content's slug for good, both carried
 * without a foreign key: contexts never join each other's tables.
 */
export const positions = learning.table(
  'positions',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    /** The topic version the block was read in. */
    topicVersion: integer('topic_version').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    /**
     * The furthest block reached in this topic (R1-08 review): never moves back when the doctor scrolls up. For a
     * metered doctor it moves forward at most one block per 10 s of wall time (learning's domain/reach.ts); the meter's
     * limit opens reading up to it. Null on rows saved before it existed (the saved block stands in).
     */
    furthestBlockId: text('furthest_block_id'),
    /** The reach clock: when `furthest_block_id` last moved, carried forward like the meter's cursor. */
    furthestAt: timestamp('furthest_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ name: 'positions_pk', columns: [t.doctorId, t.topicSlug] })],
);

/**
 * A doctor's run through one active lesson (ADR-0012 §3): the step reached, so Resume works on any device, and how each
 * step went (first try, after a hint, or shown). A learning record, never a mark. One row per doctor and lesson block;
 * "Run again" overwrites it. Last write wins by `at` (the device's time, put on the server's clock), like positions.
 */
export const lessonRuns = learning.table(
  'lesson_runs',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    /** The topic version the run was saved in. */
    topicVersion: integer('topic_version').notNull(),
    /** The lesson's step ids, in order, when the run was saved: a later version that changes them starts the run again. */
    stepIds: jsonb('step_ids').$type<string[]>().notNull(),
    /** The step the doctor is on (the last step once finished). */
    stepId: text('step_id').notNull(),
    /** Step id → `first-try` · `after-hint` · `shown`, for the steps finished so far. */
    outcomes: jsonb('outcomes').$type<Record<string, string>>().notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    at: timestamp('at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ name: 'lesson_runs_pk', columns: [t.doctorId, t.topicSlug, t.blockId] })],
);

/**
 * Every answer a doctor gives to a topic's question, in the warm-up or in the note. `correct` is decided by the server
 * from the live, signed-off version, never taken from the app, and `correct_option` is the key it was graded against,
 * so a replay returns the verdict the doctor was given even after the question leaves the note. The first answer per
 * (doctor, topic, question, phase) counts (`counted`, at most one by a partial unique index), across versions: a kept
 * question keeps its id and answer (content refuses a changed answer under the same id), so a republish keeps the
 * doctor's marks. Later answers are practice, kept for "Still confused?" and never weighed in mastery. `id` is made by
 * the app, so a retried or re-synced answer is recorded once.
 */
export const attempts = learning.table(
  'attempts',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    questionId: text('question_id').notNull(),
    /** 'warmup': the optional strip at the top; 'note': an in-note question or a case step. */
    phase: text('phase').notNull(),
    chosen: text('chosen').notNull(),
    /** 'sure' or 'guess' before the reveal on a tap; 'unasked' for a 'voice' answer (Listen, R1-25 P5; attempts_source_ck). */
    confidence: text('confidence').notNull(),
    source: text('source').notNull().default('tap'),
    correct: boolean('correct').notNull(),
    /** The right option when it was graded. Null only on answers recorded before migration 0007. */
    correctOption: text('correct_option'),
    counted: boolean('counted').notNull(),
    /** When the doctor answered (the device's clock, never later than the server's: answers can sync later). */
    answeredAt: timestamp('answered_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('attempts_counted_question_uq')
      .on(t.doctorId, t.topicSlug, t.questionId, t.phase)
      .where(sql`${t.counted}`),
    index('attempts_doctor_topic_idx').on(t.doctorId, t.topicSlug, t.answeredAt),
    check('attempts_phase_ck', sql`${t.phase} in ('warmup', 'note')`),
    check('attempts_source_ck', sql`(${t.source} = 'tap' and ${t.confidence} in ('sure', 'guess')) or (${t.source} = 'voice' and ${t.confidence} = 'unasked')`),
    check('attempts_chosen_ck', sql`${t.chosen} in ('A', 'B', 'C', 'D', 'E')`),
    check('attempts_correct_option_ck', sql`${t.correctOption} in ('A', 'B', 'C', 'D', 'E')`),
  ],
);

/**
 * A topic the doctor finished: they reached the end of its note and tapped Finish (spine steps 9 and 10). One row per
 * doctor and topic, the first finish; finishing again changes nothing. `reading_seconds` is the time the app saw the
 * note open and in front of the doctor in the session that finished it (capped), used only to make the planner's time
 * estimates personal; it decides no access.
 */
export const completions = learning.table(
  'completions',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    readingSeconds: integer('reading_seconds'),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ name: 'completions_pk', columns: [t.doctorId, t.topicSlug] }),
    check('completions_reading_seconds_ck', sql`${t.readingSeconds} is null or ${t.readingSeconds} between 0 and 14400`),
  ],
);

/**
 * A doctor's recall card (R1-07, canon 07 part 7). Made by the server: from a finished topic's pearls, mnemonics,
 * traps and the cards written into its note (`source_kind` 'block' or 'card'), and at once from a counted answer that
 * was wrong or a guess ('question'); or saved by the doctor from a concept's peek ('concept': `source_id` the concept's
 * slug, `topic_slug` its home note; R1-20b). One card per (doctor, topic, source): making it again changes
 * nothing, except that a stronger reason (a confident miss after a guess) raises its `priority` (0 strongest:
 * sureWrong, missed, guessed, note). `front` and `back` are pinned rich text as made from `topic_version`; the service
 * re-derives them from the live note while the source is still in it. `step` indexes the interval ladder (1, 3, 7, 16,
 * 35 days); `due_on` is the doctor's reading day (4 am in their zone) it is next due. A question card also pins the
 * answer key it was made against (`correct_option`, `option_keys`) and the picked option's text, so a later change of
 * the key is noticed: the live text is shown only while the key matches, and a card whose pick the new key makes right
 * is retired (`retired_at`). `suspended_at`: the doctor set the card aside (owner's route); it is never asked meanwhile.
 */
export const cards = learning.table(
  'cards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    sourceKind: text('source_kind').notNull(),
    sourceId: text('source_id').notNull(),
    priority: integer('priority').notNull(),
    front: jsonb('front').notNull(),
    back: jsonb('back').notNull(),
    /** A question card: the option picked and whether the doctor was sure. */
    picked: text('picked'),
    sure: boolean('sure'),
    /** A question card: the right option, the option keys and the picked option's text when it was made. */
    correctOption: text('correct_option'),
    optionKeys: jsonb('option_keys').$type<string[]>(),
    pickedText: jsonb('picked_text'),
    /** A note's card: the type of its source block when it was made (a pearl, mnemonic or trap; for a written card, whatever block it was written from), so a card shown from its stored faces keeps its kind. Null on a question card and on cards made before R1-104. */
    blockType: text('block_type'),
    /** Set by the doctor (POST /v1/cards/:id/suspend), cleared by unsuspend. */
    suspendedAt: timestamp('suspended_at', { withTimezone: true }),
    /** Set by the server when a corrected answer key makes the doctor's pick right: the card has nothing to teach. */
    retiredAt: timestamp('retired_at', { withTimezone: true }),
    step: integer('step').notNull().default(0),
    dueOn: date('due_on', { mode: 'string' }).notNull(),
    reviews: integer('reviews').notNull().default(0),
    lastRating: text('last_rating'),
    /** Order made in: cards made together keep the note's order (timestamps tie within a millisecond). */
    seq: bigserial('seq', { mode: 'number' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('cards_source_uq').on(t.doctorId, t.topicSlug, t.sourceKind, t.sourceId),
    // A concept card is one per doctor and concept, whichever note is its home (R1-20b).
    uniqueIndex('cards_concept_uq').on(t.doctorId, t.sourceId).where(sql`${t.sourceKind} = 'concept'`),
    index('cards_due_idx').on(t.doctorId, t.dueOn),
    check('cards_source_kind_ck', sql`${t.sourceKind} in ('block', 'card', 'question', 'concept')`),
    check('cards_priority_ck', sql`${t.priority} between 0 and 3`),
    check('cards_step_ck', sql`${t.step} between 0 and 4`),
    check('cards_picked_ck', sql`${t.picked} in ('A', 'B', 'C', 'D', 'E')`),
    check('cards_correct_option_ck', sql`${t.correctOption} in ('A', 'B', 'C', 'D', 'E')`),
    check('cards_last_rating_ck', sql`${t.lastRating} in ('forgot', 'hard', 'gotIt')`),
  ],
);

/**
 * One recall session per doctor and reading day: the cards picked for it, in order (`queue`, card ids). Stable for the
 * day, so the app and WhatsApp deliver the same session. A card rated `forgot` is appended again, at most twice per session.
 */
export const recallSessions = learning.table(
  'recall_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    localDate: date('local_date', { mode: 'string' }).notNull(),
    queue: jsonb('queue').$type<string[]>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('recall_sessions_day_uq').on(t.doctorId, t.localDate)],
);

/**
 * Every rating of a card in a session. `id` is made by the client (app or the WhatsApp adapter), so a retry is recorded
 * once; `channel` says where it was given. `due_on` and `again` are the schedule it produced.
 */
export const recallAnswers = learning.table(
  'recall_answers',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    sessionId: uuid('session_id').notNull(),
    cardId: uuid('card_id').notNull(),
    rating: text('rating').notNull(),
    channel: text('channel').notNull(),
    dueOn: date('due_on', { mode: 'string' }).notNull(),
    again: boolean('again').notNull(),
    /** The doctor's reading day the rating was given on (a late rating of an earlier session is today's). */
    ratedOn: date('rated_on', { mode: 'string' }),
    answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('recall_answers_session_idx').on(t.sessionId),
    /** Engagement's last-study lookup per doctor (R1-211: "away" days, "studied within 6 hours"). */
    index('recall_answers_doctor_at_idx').on(t.doctorId, t.answeredAt),
    index('recall_answers_card_day_idx').on(t.cardId, t.ratedOn),
    check('recall_answers_rating_ck', sql`${t.rating} in ('forgot', 'hard', 'gotIt')`),
    check('recall_answers_channel_ck', sql`${t.channel} in ('app', 'whatsapp')`),
  ],
);

/**
 * A doctor's report of a card (POST /v1/cards/:id/report, R1-07 revision 2): something in it looks wrong. Pins what the
 * doctor was shown: the topic's LIVE version at the time (`topic_version`; the card's own creation version is on the
 * card), whether the faces were the live note's or those pinned when the card was made (`shown`), and the source, so
 * the report still names the block after a republish. One per doctor, card and live version: a second report of the
 * same card returns the first until the topic is republished, then the doctor can report it again. `reason` is the
 * doctor's optional words. A report changes nothing about the card or the session; it is the record a reviewer works
 * from (canon 04 step 7; GET /v1/admin/card-reports).
 */
export const cardReports = learning.table(
  'card_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    cardId: uuid('card_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    shown: text('shown').notNull().default('live'),
    sourceKind: text('source_kind').notNull(),
    sourceId: text('source_id').notNull(),
    reason: text('reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('card_reports_card_version_uq').on(t.doctorId, t.cardId, t.topicVersion),
    index('card_reports_doctor_time_idx').on(t.doctorId, t.createdAt),
    index('card_reports_topic_idx').on(t.topicSlug, t.topicVersion, t.sourceId),
    check('card_reports_source_kind_ck', sql`${t.sourceKind} in ('block', 'card', 'question', 'concept')`),
    check('card_reports_shown_ck', sql`${t.shown} in ('live', 'pinned')`),
    check('card_reports_reason_ck', sql`char_length(${t.reason}) <= 500`),
  ],
);

/**
 * Rx's check of a typed recall answer (R1-26, board "Recall, revision 2"). `id` is made by the client, so a retry is
 * checked once. Rx's verdict and suggested rating are kept for learning analytics; the doctor's own rating is the
 * recall answer. `failure` is the typed AI code when Rx could not check (then the verdict is null and the answer just
 * shows). `answer` is the doctor's words (≤ 300 characters): earlier wrong answers feed "why it slips".
 */
export const recallChecks = learning.table(
  'recall_checks',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    cardId: uuid('card_id').notNull(),
    sessionId: uuid('session_id').notNull(),
    answer: text('answer').notNull(),
    /** True when the doctor answered the card's new angle. */
    angle: boolean('angle').notNull().default(false),
    verdict: text('verdict'),
    suggested: text('suggested'),
    line: text('line'),
    whySlips: text('why_slips'),
    failure: text('failure'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('recall_checks_card_idx').on(t.cardId, t.createdAt),
    index('recall_checks_doctor_time_idx').on(t.doctorId, t.createdAt),
    index('recall_checks_session_idx').on(t.sessionId),
    check('recall_checks_verdict_ck', sql`${t.verdict} in ('right', 'close', 'notYet')`),
    check('recall_checks_suggested_ck', sql`${t.suggested} in ('forgot', 'hard', 'gotIt')`),
    check('recall_checks_answer_ck', sql`char_length(${t.answer}) between 1 and 300`),
  ],
);

/**
 * A card's new angle (R1-26): Rx's rewritten question from the same source block, made once per card and topic version
 * and kept, so the doctor sees the same angle again and a reviewer can trace a report. The answer stays the card's own.
 */
export const cardAngles = learning.table(
  'card_angles',
  {
    cardId: uuid('card_id').notNull(),
    topicVersion: integer('topic_version').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    stem: text('stem').notNull(),
    page: text('page'),
    model: text('model').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.cardId, t.topicVersion] })],
);

/**
 * Rx's read of a session's slips (R1-26, the done screen): one sentence, kept per session and number of slips, so the
 * done screen shows the same line on a reload and a later slip writes a new one.
 */
export const recallSessionNotes = learning.table(
  'recall_session_notes',
  {
    sessionId: uuid('session_id').notNull(),
    /** The slipped cards' ids, sorted and hashed (sha-256, hex): a different set of slips is a different sentence. */
    slips: text('slips').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    line: text('line').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.slips] })],
);

/**
 * A doctor's question to Rx (R1-21, ADR-0014 §6). The id is the app's, so a retry asks once. A row is reserved
 * `pending` under the doctor's lock before the model is called, which is what makes the daily count exact; `day` is the
 * doctor's reading day (their zone). `reply` holds the answer or the not-in-note reply as sent to the app, `reading`
 * what Rx read. `anchor_*` are the selected line (block, part, table cell, character range); all null when asked
 * from Search. A doctor's rows older than 90 days are deleted when they next ask.
 */
export const rxAsks = learning.table(
  'rx_asks',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    day: date('day').notNull(),
    question: text('question').notNull(),
    topicSlug: text('topic_slug'),
    topicTitle: text('topic_title'),
    topicVersion: integer('topic_version'),
    anchorBlock: text('anchor_block'),
    anchorPart: text('anchor_part'),
    anchorCell: integer('anchor_cell'),
    anchorFrom: integer('anchor_from'),
    anchorTo: integer('anchor_to'),
    parentId: uuid('parent_id'),
    state: text('state').notNull().default('pending'),
    failure: text('failure'),
    reading: jsonb('reading').notNull().default(sql`'[]'::jsonb`),
    reply: jsonb('reply'),
    checkQuestionId: text('check_question_id'),
    checkBlock: text('check_block'),
    reportedAt: timestamp('reported_at', { withTimezone: true }),
    reportReason: text('report_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    answeredAt: timestamp('answered_at', { withTimezone: true }),
  },
  (t) => [
    index('rx_asks_doctor_day_idx').on(t.doctorId, t.day),
    index('rx_asks_reported_idx').on(t.reportedAt).where(sql`${t.reportedAt} is not null`),
    check('rx_asks_state_ck', sql`${t.state} in ('pending', 'answer', 'notInNote', 'failed')`),
    check('rx_asks_question_ck', sql`char_length(${t.question}) between 1 and 300`),
    check('rx_asks_report_reason_ck', sql`char_length(${t.reportReason}) <= 500`),
    check('rx_asks_anchor_ck', sql`${t.anchorBlock} is null or ${t.topicSlug} is not null`),
  ],
);

/**
 * The two questions Rx offers when a doctor selects a line (board Rx2SuggestPhone): made once per block or part
 * (row, item, node; '' for the block) of a live version at a depth ('' for doctors with none), and shared by every
 * doctor at that depth, so opening the sheet costs a model call only the first time. Older versions' rows go when a
 * newer version's are saved.
 */
export const rxOpeners = learning.table(
  'rx_openers',
  {
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    blockId: text('block_id').notNull(),
    part: text('part').notNull().default(''),
    segment: text('segment').notNull().default(''),
    suggestions: jsonb('suggestions').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.topicSlug, t.topicVersion, t.blockId, t.part, t.segment] })],
);
