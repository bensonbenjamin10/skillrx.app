import { sql } from 'drizzle-orm';
import { bigint, check, index, integer, jsonb, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { topics, topicVersions } from './content';
import { content } from './content-namespace';

// content.ts re-exports this file, so the import above from './content' is a cycle: use its tables only inside
// `() =>` callbacks (as `references` does), never while this module is first evaluated.

/**
 * Listen mode (R1-25 P2a, ADR-0028). Audio of live notes, recorded by the in-process recorder after publish. No doctor
 * data: a note's script and its recordings.
 */

/**
 * One row per published version the recorder has seen: the script built from it (the recorder is its only writer, after
 * the publish commits), or, when the pure build threw, `script` null with its typed code and how often it failed (after
 * 3 the version waits for `record_listen` or a new rules version). `voice_key` and `keys`: the Standard voice the
 * version's recordings were queued under and their keys; a new voice key queues them again (null: no voice bound yet).
 * A built script is rebuilt when the running code's stamp (rules, recording and lexicon versions, compared in that
 * order) is newer than the one it was built with; never when it is older, so two replicas in a deploy never flip-flop.
 */
export const listenScripts = content.table(
  'listen_scripts',
  {
    versionId: uuid('version_id')
      .primaryKey()
      .references(() => topicVersions.id),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id),
    rulesVersion: smallint('rules_version').notNull(),
    recordingVersion: smallint('recording_version').notNull().default(0),
    /** The lexicon file's own `version` (raised with every edit; a unit test pins it to the file's hash). */
    lexiconVersion: smallint('lexicon_version').notNull().default(0),
    /** The pronunciation lexicon's hash when built: part of the script's version, never of a recording's key. */
    lexiconHash: text('lexicon_hash').notNull(),
    /** Sections → depth variants → items, the questions' and phrases' segments, the segments served (content's ListenScript). */
    script: jsonb('script'),
    /** Characters the voice is given for the note (each distinct variant once, questions, phrases). */
    chars: integer('chars').notNull().default(0),
    failedCode: text('failed_code'),
    failures: smallint('failures').notNull().default(0),
    voiceKey: text('voice_key'),
    keys: text('keys').array().notNull().default(sql`'{}'::text[]`),
    builtAt: timestamp('built_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    index('listen_scripts_topic_idx').on(t.topicId),
    check('listen_scripts_built_ck', sql`${t.script} is not null or ${t.failedCode} is not null`),
  ],
);

/**
 * One row per recording key (sha256 of what is said and the voice that says it): a section's file, a question's file
 * or the phrases file. Content-addressed, so one row serves every version, variant and note that says the same words.
 * Claimed one at a time on a lease (`claimed_until`, `lease_token`); vendor calls run outside any transaction, and a
 * finish counts only while the lease is held. `timings`: sentence or segment id → [startMs, endMs].
 */
export const listenRecordings = content.table(
  'listen_recordings',
  {
    key: text('key').primaryKey(),
    kind: text('kind').notNull(),
    voice: text('voice').notNull(),
    voiceKey: text('voice_key').notNull(),
    /** What to say ({ sentences: [{ id, spoken }] }), so a retry needs no rebuild. */
    input: jsonb('input').notNull(),
    /** Characters to be given to the voice: the budget's estimate before billing. */
    inputChars: integer('input_chars').notNull(),
    status: text('status').notNull(),
    /** 0 a republished note's changed sections, 1 a new note, 2 backfill: claimed in that order. */
    priority: smallint('priority').notNull(),
    attempts: smallint('attempts').notNull().default(0),
    nextTryAt: timestamp('next_try_at', { withTimezone: true }).notNull(),
    claimedUntil: timestamp('claimed_until', { withTimezone: true }),
    leaseToken: uuid('lease_token'),
    /** A typed code only, never a vendor's message. */
    lastError: text('last_error'),
    /** The sentence or segment id a refusal named, when the voice said which. */
    lastErrorItem: text('last_error_item'),
    /** The file of the claim that finished: `listen/<key>.<lease token>.mp3`, so a late writer never overwrites it. */
    objectKey: text('object_key'),
    bytes: integer('bytes'),
    durationMs: integer('duration_ms'),
    timings: jsonb('timings'),
    charsBilled: integer('chars_billed'),
    recordedAt: timestamp('recorded_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    index('listen_recordings_claim_idx').on(t.status, t.nextTryAt),
    // The claim's in-flight estimate and the stale-lease sweep read only leased rows.
    index('listen_recordings_leased_idx').on(t.voice).where(sql`${t.status} = 'recording'`),
    check('listen_recordings_kind_ck', sql`${t.kind} in ('section', 'question', 'phrases')`),
    check('listen_recordings_voice_ck', sql`${t.voice} in ('standard', 'teacher')`),
    check('listen_recordings_status_ck', sql`${t.status} in ('pending', 'recording', 'ready', 'failed')`),
    check('listen_recordings_ready_ck', sql`${t.status} <> 'ready' or (${t.objectKey} is not null and ${t.durationMs} is not null and ${t.timings} is not null and ${t.bytes} is not null)`),
    check('listen_recordings_lease_ck', sql`${t.status} <> 'recording' or (${t.claimedUntil} is not null and ${t.leaseToken} is not null)`),
  ],
);

/**
 * Every characters-billed vendor call, append-only (R1-25 P2a review M1): the daily budget sums this, so a re-recorded
 * row, a failed attempt and a lost lease all count. `chunk_key`: the chunk cache object the call wrote, so the sweep can
 * delete chunks a failed or lost row left behind. Rows older than 35 days are pruned by the monthly sweep.
 */
export const listenSpend = content.table(
  'listen_spend',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    voice: text('voice').notNull(),
    /** The recording the call was for (no foreign key: the sweep may delete the row; its spend still counts). */
    key: text('key').notNull(),
    chunkKey: text('chunk_key').notNull(),
    chars: integer('chars').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
  },
  (t) => [index('listen_spend_voice_at_idx').on(t.voice, t.at), check('listen_spend_voice_ck', sql`${t.voice} in ('standard', 'teacher')`)],
);
