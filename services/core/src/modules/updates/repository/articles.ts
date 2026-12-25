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
}
export interface SignOff {
  actorId: string;
  checkedBy: string;
  seen: readonly string[];
}
export type Outcome = { kind: 'done' | 'same'; update: StoredUpdate } | { kind: 'no'; refusal: Extract<Verdict, { kind: 'no' }>['refusal'] };

/** Port: updates, their drafts and what was signed off. Every change writes its event in the same transaction. */
export interface Articles {
  /** Live for this specialty and first published since `since`, or saved by the doctor; newest first, at most `max`. */
  feed(specialtyId: string, since: Date, savedIds: readonly string[], max: number): Promise<ReadableUpdate[]>;
  readable(slug: string): Promise<ReadableUpdate | null>;
  byId(id: string): Promise<StoredUpdate | null>;
  bySlug(slug: string): Promise<StoredUpdate | null>;
  /** Newest change first. */
  list(max: number): Promise<StoredUpdate[]>;
  /**
   * New by slug, or in place of the draft that waits (sent back or not). With `over`, only when the row is still as the
   * writer left it: `null`, no update by this name yet; else this draft (`hash` null: a row with none waiting), sent back for this (or not at all). Null: it is not, and nothing changed.
   */
  saveDraft(d: NewDraft, now: Date, over?: { hash: string | null; sentBackFor: string | null } | null): Promise<StoredUpdate | null>;
  /** Who kept this draft: an admin; null, the server itself. */
  keptBy(id: string, hash: string): Promise<string | null>;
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
