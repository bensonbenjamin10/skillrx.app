import type { EngineDay } from '@skillrx/contracts';
import type { FoundItem, StoredFind } from '../domain/model';

/** Port: what the engine found, and its days. */
export interface Finds {
  /** Keeps what is new; returns how many were. */
  keep(specialtyId: string, items: readonly FoundItem[], now: Date): Promise<number>;
  /** Undecided ones, and those chosen before that came to nothing (a few times at most), published since `since` (YYYY-MM-DD), newest first; never an address another specialty's update was written from. */
  undecided(specialtyId: string, since: string, max: number): Promise<StoredFind[]>;
  byId(id: string): Promise<StoredFind | null>;
  settle(id: string, to: { state: 'chosen' | 'skipped' | 'written' | 'failed' | 'new'; why: string; text?: string }): Promise<void>;
  /** The day's claim for a specialty, as the id of this run: null when it was claimed (and, unless `again`, however it ended). A claim left running since before `stale` is taken over. */
  claimDay(specialtyId: string, day: string, again: boolean, stale: Date, now: Date): Promise<string | null>;
  /** The run says it is still at work. False: another took the day over, so this one stops. */
  renewDay(runId: string, now: Date): Promise<boolean>;
  /** Only the run that holds the day ends it. */
  endDay(runId: string, end: { state: 'done' | 'failed'; found: number; written: number; note: string }): Promise<void>;
  days(max: number): Promise<EngineDay[]>;
}
export const FINDS = Symbol('UPDATE_FINDS');
