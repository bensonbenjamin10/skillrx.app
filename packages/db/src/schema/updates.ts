import { sql } from 'drizzle-orm';
import { boolean, check, date, index, integer, jsonb, pgSchema, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** The updates context owns this schema (ADR-0038): daily updates per specialty, and the engine that drafts them. No other context reads it. */
export const updates = pgSchema('updates');

/**
 * One update. `draft` is what waits for a doctor's sign-off (with its hash and the check of its claims); `live` is
 * exactly what was signed off, which is all a learner is ever served. A correction is a new draft on the same row: the
 * live one stays until the new one is signed off, then `live_version` goes up. `published_at` is the first sign-off and
 * places it in the feed; `checked_at` the latest. Withdrawn: nobody is served it until it is signed off again.
 * `specialties` are the live document's, for the feed's query. `reviewer_id` is an admin's own act
 * and stays when an account goes (as content's sign-offs do).
 */
export const articles = updates.table(
  'articles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    /** 'engine' or 'hand': who wrote the latest draft. */
    origin: text('origin').notNull(),
    /** The find the engine wrote it from. */
    findId: uuid('find_id'),
    draft: jsonb('draft'),
    draftHash: text('draft_hash'),
    /** ClaimCheck[] of the draft. */
    draftClaims: jsonb('draft_claims'),
    /** The second reading of the draft: 'running', 'done' or 'missing' (it could not be made). */
    draftReading: text('draft_reading'),
    draftAt: timestamp('draft_at', { withTimezone: true }),
    sentBackFor: text('sent_back_for'),
    live: jsonb('live'),
    liveHash: text('live_hash'),
    liveVersion: integer('live_version').notNull().default(0),
    /** Each correction of what was live, newest first: { version, at, note, changes }, the doctor's line and the words that changed (ADR-0043). */
    corrections: jsonb('corrections').notNull().default(sql`'[]'::jsonb`),
    specialties: text('specialties').array().notNull().default(sql`'{}'::text[]`),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    checkedAt: timestamp('checked_at', { withTimezone: true }),
    checkedBy: text('checked_by'),
    reviewerId: uuid('reviewer_id'),
    withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
    withdrawnFor: text('withdrawn_for'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('articles_slug_uq').on(t.slug),
    index('articles_published_idx').on(t.publishedAt),
    check('articles_origin_ck', sql`${t.origin} in ('engine', 'hand')`),
    check('articles_draft_ck', sql`(${t.draft} is null) = (${t.draftHash} is null) and (${t.draft} is null) = (${t.draftClaims} is null) and (${t.draft} is null) = (${t.draftReading} is null)`),
    check('articles_reading_ck', sql`${t.draftReading} is null or ${t.draftReading} in ('running', 'done', 'missing')`),
    check('articles_live_ck', sql`${t.live} is null or (${t.liveHash} is not null and ${t.liveVersion} > 0 and ${t.publishedAt} is not null and ${t.checkedAt} is not null and ${t.checkedBy} is not null)`),
  ],
);

/** What was done to an update, by whom: drafted, sent back, published (with the claims the doctor read themselves), withdrawn. Append only. */
export const events = updates.table(
  'events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    articleId: uuid('article_id').notNull(),
    what: text('what').notNull(),
    /** The admin's id; null: the engine. */
    actorId: uuid('actor_id'),
    detail: jsonb('detail').notNull().default(sql`'{}'::jsonb`),
    traceId: text('trace_id').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('events_article_idx').on(t.articleId, t.at)],
);

/** Something new the engine found at a source, once per address. `text`: the original's words, kept to check a draft against. */
export const finds = updates.table(
  'finds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    specialtyId: text('specialty_id').notNull(),
    sourceName: text('source_name').notNull(),
    url: text('url').notNull(),
    /** Where its full words are, when not at `url` (a PDF). */
    textUrl: text('text_url'),
    title: text('title').notNull(),
    snippet: text('snippet').notNull(),
    publishedOn: date('published_on', { mode: 'string' }).notNull(),
    india: boolean('india').notNull().default(false),
    /** 'new', 'planned' (picked by a catch-up, to be written), 'chosen', 'skipped', 'written' or 'failed'. */
    state: text('state').notNull().default('new'),
    why: text('why'),
    /** Times it was chosen: one that failed is offered again, up to a few times. */
    tries: integer('tries').notNull().default(0),
    text: text('text'),
    /** Picked by a catch-up: older news, whose waiting draft does not hold up the morning's (ADR-0048 §5). */
    caughtUp: boolean('caught_up').notNull().default(false),
    foundAt: timestamp('found_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('finds_specialty_url_uq').on(t.specialtyId, t.url),
    index('finds_state_idx').on(t.specialtyId, t.state),
    check('finds_state_ck', sql`${t.state} in ('new', 'planned', 'chosen', 'skipped', 'written', 'failed')`),
  ],
);

/** One row per specialty and India day: the claim that lets one replica run it, and what came of it. */
export const engineDays = updates.table(
  'engine_days',
  {
    specialtyId: text('specialty_id').notNull(),
    day: date('day', { mode: 'string' }).notNull(),
    state: text('state').notNull().default('running'),
    /** The run that holds the day: only it may end it. */
    runId: uuid('run_id').notNull(),
    /** When it was claimed, or last said it is still at work. */
    claimedAt: timestamp('claimed_at', { withTimezone: true }).notNull(),
    found: integer('found').notNull().default(0),
    written: integer('written').notNull().default(0),
    note: text('note').notNull().default(''),
  },
  (t) => [primaryKey({ columns: [t.specialtyId, t.day] }), check('engine_days_state_ck', sql`${t.state} in ('running', 'done', 'failed')`)],
);

/** One row per specialty: its last catch-up (the best of the past year, until it has enough updates), and the claim that lets one replica run it. */
export const catchUps = updates.table(
  'catch_ups',
  {
    specialtyId: text('specialty_id').primaryKey(),
    /** The India day it last ran: once a day, until there are enough. */
    day: date('day', { mode: 'string' }).notNull(),
    state: text('state').notNull().default('running'),
    runId: uuid('run_id').notNull(),
    claimedAt: timestamp('claimed_at', { withTimezone: true }).notNull(),
    /** Times it stopped that day because a source or the model was down. */
    pauses: integer('pauses').notNull().default(0),
    written: integer('written').notNull().default(0),
    note: text('note').notNull().default(''),
  },
  (t) => [check('catch_ups_state_ck', sql`${t.state} in ('running', 'done', 'failed')`)],
);

/** An update a doctor saved. */
export const saves = updates.table(
  'saves',
  { doctorId: uuid('doctor_id').notNull(), articleId: uuid('article_id').notNull(), savedAt: timestamp('saved_at', { withTimezone: true }).notNull().defaultNow() },
  (t) => [primaryKey({ columns: [t.doctorId, t.articleId] })],
);

/** The newest version of an update a doctor opened, so that a correction since then can be marked for them (ADR-0043). */
export const opens = updates.table(
  'opens',
  { doctorId: uuid('doctor_id').notNull(), articleId: uuid('article_id').notNull(), version: integer('version').notNull(), at: timestamp('at', { withTimezone: true }).notNull().defaultNow() },
  (t) => [primaryKey({ columns: [t.doctorId, t.articleId] })],
);

/** An answer of Rx about an update, counted for the day's limit. The question's words are not kept. */
export const asks = updates.table(
  'asks',
  { id: uuid('id').primaryKey(), doctorId: uuid('doctor_id').notNull(), articleId: uuid('article_id').notNull(), day: date('day', { mode: 'string' }).notNull(), at: timestamp('at', { withTimezone: true }).notNull().defaultNow() },
  (t) => [index('asks_doctor_day_idx').on(t.doctorId, t.day)],
);

/** A question for a reviewing doctor. Its answer is shown under the update to everyone, without the asker's name. */
export const questions = updates.table(
  'questions',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    articleId: uuid('article_id').notNull(),
    words: text('words').notNull(),
    askedAt: timestamp('asked_at', { withTimezone: true }).notNull().defaultNow(),
    answer: text('answer'),
    answeredBy: text('answered_by'),
    answererId: uuid('answerer_id'),
    answeredAt: timestamp('answered_at', { withTimezone: true }),
    /** Rx had no answer and passed it on; false: the doctor sent it. */
    byRx: boolean('by_rx').notNull().default(false),
    /** When the reviewing doctors were told that it waits. */
    toldAt: timestamp('told_at', { withTimezone: true }),
    /** Left without an answer by a reviewing doctor. */
    closedAt: timestamp('closed_at', { withTimezone: true }),
    closerId: uuid('closer_id'),
  },
  (t) => [
    index('questions_article_idx').on(t.articleId, t.askedAt),
    index('questions_doctor_idx').on(t.doctorId),
    check('questions_words_ck', sql`char_length(${t.words}) between 5 and 300`),
    check('questions_answer_ck', sql`(${t.answer} is null) = (${t.answeredAt} is null) and (${t.answer} is null) = (${t.answeredBy} is null)`),
    check('questions_closed_ck', sql`${t.closedAt} is null or ${t.answer} is null`),
  ],
);
