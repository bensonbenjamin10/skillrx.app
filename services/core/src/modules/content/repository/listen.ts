import type { ListenVoice } from '@skillrx/contracts';
import type { PlannedRecording, RecordingInput, StoredListenScript } from '../domain/listen-recordings';
import type { RecordingFacts } from '../domain/listen-manifest';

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

/** A live version with no script yet (or a build that failed fewer than three times). */
export interface Unscripted {
  topicId: string;
  versionId: string;
  slug: string;
  signedOffAt: Date;
  /** The topic had a script for an earlier version: a republish, recorded first. */
  republish: boolean;
}

export interface ScriptWrite {
  topicId: string;
  versionId: string;
  rulesVersion: number;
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
  unscripted(limit: number): Promise<Unscripted[]>;
  /** Writes the script and queues its rows in one short transaction (lock 1203/2). False: another replica wrote it first. */
  writeScript(w: ScriptWrite, now: Date): Promise<boolean>;
  /** A build that threw: recorded with its typed code; after three the version waits for `record_listen`. */
  scriptFailed(f: { topicId: string; versionId: string; rulesVersion: number; lexiconHash: string; code: string }, now: Date): Promise<void>;
  /** Live scripts not yet queued under this voice key (no voice when built, or the voice changed). */
  unqueued(voiceKey: string, limit: number): Promise<Array<{ versionId: string; script: StoredListenScript }>>;
  queue(versionId: string, q: QueuedVoice, priority: number, now: Date): Promise<void>;
  /**
   * Claims the next row of a voice (priority, then age), on a lease, under lock 1203/1 for the claim alone. 'budget':
   * the next row would take today's characters past `budget`; null: nothing to claim.
   */
  claim(voice: ListenVoice, budget: number, leaseMs: number, now: Date): Promise<ClaimedRow | 'budget' | null>;
  /** Marks it ready, only while the lease holds. False: the lease was lost and the row reclaimed. */
  finish(key: string, leaseToken: string, done: Finished, now: Date): Promise<boolean>;
  /** A failure: back to pending at `retryAt`, or failed when it is null. Only while the lease holds. */
  fail(key: string, leaseToken: string, code: string, item: string | null, retryAt: Date | null): Promise<boolean>;
  /** Gives the row back untouched (its attempt not counted): the voice was paused. */
  release(key: string, leaseToken: string): Promise<void>;
  /** Characters recorded today (UTC) in a voice. */
  spentToday(voice: ListenVoice, now: Date): Promise<number>;
  liveScript(slug: string): Promise<LiveScript | null>;
  recordings(keys: readonly string[]): Promise<Map<string, RecordingFacts>>;
  /** Per live note (or one): its script and its rows under its queued voice key. */
  status(slug: string | null, now: Date): Promise<NoteCounts[]>;
  /**
   * Puts a live note's rows back to pending: failed ones and expired leases (`failedOnly`), or all but a held lease; and
   * a script whose build failed is tried again. Null: the note is not live.
   */
  reset(slug: string, failedOnly: boolean, now: Date): Promise<number | null>;
  /** Deletes rows no live or last-withdrawn version uses (not while leased); returns their object keys. */
  sweep(now: Date): Promise<string[]>;
}
export const LISTEN_STORE = Symbol('LISTEN_STORE');
