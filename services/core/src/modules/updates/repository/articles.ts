import type { ClaimCheck, SecondReading, UpdateDocument } from '@skillrx/contracts';
import type { ReadableUpdate, StoredUpdate } from '../domain/model';
import type { Verdict } from '../domain/lifecycle';

export interface NewDraft {
  document: UpdateDocument;
  hash: string;
  claims: ClaimCheck[];
  reading: SecondReading;
  origin: 'engine' | 'hand';
  findId: string | null;
  /** The admin; null: the engine, or an update that came with the build. */
  actorId: string | null;
  /** Its last doubted lines were put right, or tried: not to be tried again. */
  tidied?: boolean;
}
export interface SignOff {
  actorId: string;
  checkedBy: string;
  seen: readonly string[];
  /** What was wrong in the version doctors read until now; null: nothing. */
  correction: string | null;
}
export type Outcome = { kind: 'done' | 'same'; update: StoredUpdate } | { kind: 'no'; refusal: Extract<Verdict, { kind: 'no' }>['refusal'] };

/**
 * The row as the writer left it: this draft (`hash` null: none waiting), sent back for this. `shipped`, for a build's own
 * newer version: also still live as this or not at all, not withdrawn, and this version never a draft here before.
 */
export interface Over {
  hash: string | null;
  sentBackFor: string | null;
  shipped?: { liveHash: string | null };
}

/** Port: updates, their drafts and what was signed off. Every change writes its event in the same transaction. */
export interface Articles {
  /** Live for this specialty and first published since `since`, or saved by the doctor; newest first, at most `max`. */
  feed(specialtyId: string, since: Date, savedIds: readonly string[], max: number): Promise<ReadableUpdate[]>;
  /** Live for any specialty, newest first, at most `max`: the public website's list. */
  latest(max: number): Promise<ReadableUpdate[]>;
  readable(slug: string): Promise<ReadableUpdate | null>;
  byId(id: string): Promise<StoredUpdate | null>;
  bySlug(slug: string): Promise<StoredUpdate | null>;
  /** Newest change first. */
  /** The titles of a specialty's updates, live or waiting: without their pages, so it may be asked often. */
  titles(specialtyId: string): Promise<string[]>;
  list(max: number): Promise<StoredUpdate[]>;
  /** The engine's drafts that wait, read a second time, with lines to look at: never live, sent back, reworded by a doctor or tidied before; oldest first. */
  untidy(): Promise<StoredUpdate[]>;
  /**
   * New by slug, or in place of the draft that waits (sent back or not). With `over`, only when the row is still as the
   * writer left it: `null`, no update by this name yet; else as `Over` says. Null: it is not, and nothing changed.
   */
  saveDraft(d: NewDraft, now: Date, over?: Over | null): Promise<StoredUpdate | null>;
  /** Whether this version came with a build, and from no doctor and not the engine. */
  cameShipped(id: string, hash: string): Promise<boolean>;
  /** Whether this very version was ever a draft here. */
  wasDraft(id: string, hash: string): Promise<boolean>;
  /** How the second reading ended, and the checks after it, only while the same draft waits. */
  recheck(id: string, hash: string, reading: SecondReading, claims: ClaimCheck[]): Promise<boolean>;
  /** Each decides on the row as it stands, under its lock. */
  publish(id: string, decide: (u: StoredUpdate | null) => Verdict, by: SignOff, now: Date): Promise<Outcome>;
  discard(id: string, decide: (u: StoredUpdate | null) => Verdict, actorId: string, now: Date): Promise<Outcome>;
  sendBack(id: string, decide: (u: StoredUpdate | null) => Verdict, reason: string, actorId: string, now: Date): Promise<Outcome>;
  withdraw(id: string, decide: (u: StoredUpdate | null) => Verdict, reason: string, actorId: string, now: Date): Promise<Outcome>;
}
export const ARTICLES = Symbol('UPDATE_ARTICLES');
