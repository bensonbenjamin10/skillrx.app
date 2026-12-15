import type { ListenVoice } from '@skillrx/contracts';
import type { PlannedRecording, RecordingInput, StoredListenScript } from '../domain/listen-recordings';
import type { RecordingFacts } from '../domain/listen-manifest';

/** Tries of one row before it is failed, counting reclaimed leases (a crash mid-call), not only reported failures. */
export const LISTEN_MAX_ATTEMPTS = 8;

/** What a stored script was built with, compared as a tuple in this order (the running code's is LISTEN_BUILD_STAMP). */
export interface BuildStamp {
  rulesVersion: number;
  recordingVersion: number;
  lexiconVersion: number;
}

/**
 * Port: Listen's scripts and recordings (R1-25 P2a, ADR-0028). Every write is a short transaction; no vendor call ever
 * runs inside one. Rows are claimed one at a time on a lease, and a finish or failure counts only while the claimer still
 * holds that lease (server plan v2 H2).
 */

/** A voice's files for one version. `maxChars`: a file whose input is longer is failed at once (LISTEN_SECTION_TOO_LONG). */
export interface QueuedVoice {
  voice: ListenVoice;
  key: string;
  rows: PlannedRecording[];
  maxChars: number;
}

/** A live version with no script yet, a build that failed fewer than three times, or a script built by older rules. */
export interface Unscripted {
  topicId: string;
  versionId: string;
  slug: string;
  signedOffAt: Date;
  /** The topic had a script for an earlier version: a republish, recorded first. */
  republish: boolean;
  /** Its script is built, but under an older stamp (rules, recording or lexicon version): rebuilt at backfill priority. */
  stale: boolean;
}

export interface ScriptWrite {
  topicId: string;
  versionId: string;
  stamp: BuildStamp;
  lexiconHash: string;
  script: StoredListenScript;
  chars: number;
  /** The voice, its key and its files; null when no voice is bound (queued later). */
  voice: QueuedVoice | null;
  priority: number;
}

/** A row claimed for recording: its lease token proves the claim at finish. */
export interface ClaimedRow {
  key: string;
  kind: 'section' | 'question' | 'phrases';
  voice: ListenVoice;
  voiceKey: string;
  input: RecordingInput;
  attempts: number;
  leaseToken: string;
}

/** A finish: `won` false when the lease was lost; `replaced`, the earlier file of a row recorded again (to delete). */
export interface FinishResult {
  won: boolean;
  replaced: string | null;
}

export interface Finished {
  objectKey: string;
  bytes: number;
  durationMs: number;
  timings: Record<string, [number, number]>;
  charsBilled: number;
}

export interface LiveScript {
  slug: string;
  version: number;
  versionId: string;
  /** The live note's title (its document's), for a line that names the note (Today's "Resume listening", R1-25 P7). */
  title: string;
  lexiconHash: string;
  /** Null until the recorder has built it, or when its build failed. */
  script: StoredListenScript | null;
}

export interface NoteCounts {
  slug: string;
  title: string;
  version: number;
  script: 'built' | 'waiting' | 'failed';
  scriptError: string | null;
  chars: number;
  queuedFor: string | null;
  ready: number;
  recording: number;
  pending: number;
  failed: number;
  stale: number;
  errors: Array<{ code: string; rows: number }>;
}

export interface ListenStore {
  /** Live versions to build: no script, a failed build (under three), or a script built under a stamp older than `stamp`. */
  unscripted(limit: number, stamp: BuildStamp): Promise<Unscripted[]>;
  /**
   * Writes the script and queues its rows in one short transaction (lock 1203/2), replacing a script built under an older
   * stamp. False: another replica wrote it first (or wrote it under a newer stamp).
   */
  writeScript(w: ScriptWrite, now: Date): Promise<boolean>;
  /**
   * A build that threw: recorded with its typed code; after three the version waits for `record_listen`. A stale built
   * script keeps serving meanwhile.
   */
  scriptFailed(f: { topicId: string; versionId: string; stamp: BuildStamp; lexiconHash: string; code: string }, now: Date): Promise<void>;
  /** Live scripts not yet queued under this voice key (no voice when built, the voice changed, or a row of theirs is missing). */
  unqueued(voiceKey: string, limit: number): Promise<Array<{ versionId: string; script: StoredListenScript }>>;
  queue(versionId: string, q: QueuedVoice, priority: number, now: Date): Promise<void>;
  /**
   * Claims the next row of a voice (priority, then age), on a lease, under lock 1203/1 for the claim alone. A lapsed lease
   * on a row already tried LISTEN_MAX_ATTEMPTS times is failed (LISTEN_LEASE_EXPIRED), never claimed again. 'budget':
   * today's billed characters plus the leased rows' estimates plus this row's would pass `budget`; null: nothing to claim.
   */
  claim(voice: ListenVoice, budget: number, leaseMs: number, now: Date): Promise<ClaimedRow | 'budget' | null>;
  /** Whether the lease is still held (checked before a file is put). */
  holds(key: string, leaseToken: string, now: Date): Promise<boolean>;
  /** Records one billed vendor call, append-only: the budget counts every one, whatever becomes of its row. */
  spend(s: { voice: ListenVoice; key: string; chunkKey: string; chars: number }, now: Date): Promise<void>;
  /** Marks it ready with its own file, only while the lease holds. */
  finish(key: string, leaseToken: string, done: Finished, now: Date): Promise<FinishResult>;
  /** A failure: back to pending at `retryAt`, or failed when it is null. Only while the lease holds. */
  fail(key: string, leaseToken: string, code: string, item: string | null, retryAt: Date | null): Promise<boolean>;
  /** Gives the row back untouched (its attempt not counted): the voice was paused. */
  release(key: string, leaseToken: string): Promise<void>;
  /** Characters billed today (UTC) in a voice: every vendor call, from the spend record. */
  spentToday(voice: ListenVoice, now: Date): Promise<number>;
  liveScript(slug: string): Promise<LiveScript | null>;
  recordings(keys: readonly string[]): Promise<Map<string, RecordingFacts>>;
  /** The file of a ready recording; null when it is not ready. */
  readyFile(key: string): Promise<string | null>;
  /** The file of the most recently recorded ready recording, any note; null when none is ready (R1-182's range probe). */
  latestReadyFile(): Promise<string | null>;
  /** Per live note (or one): its script and its rows under its queued voice key (a missing row counts as pending). */
  status(slug: string | null, now: Date): Promise<NoteCounts[]>;
  /**
   * Puts a live note's rows back to pending: failed ones and expired leases (`failedOnly`), or all but a held lease; and
   * a script whose build failed is tried again. Null: the note is not live.
   */
  reset(slug: string, failedOnly: boolean, now: Date): Promise<number | null>;
  /**
   * Under lock 1203/2: deletes rows no topic's live, last-scripted or last-withdrawn version uses (not while leased, not
   * made in the last day), and spend older than 35 days. Returns the files to delete: the rows' files and the chunks
   * of the pruned spend no newer call shares.
   */
  sweep(now: Date): Promise<{ rows: number; objects: string[] }>;
}
export const LISTEN_STORE = Symbol('LISTEN_STORE');
