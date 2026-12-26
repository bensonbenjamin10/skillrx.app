import type { EngineDay } from '@skillrx/contracts';
import type { FoundItem, StoredFind } from '../domain/model';

/** Port: what the engine found, and its days. */
export interface Finds {
  /** Keeps what is new; returns how many were. */
  keep(specialtyId: string, items: readonly FoundItem[], now: Date): Promise<number>;
  /** Undecided ones, and those chosen before that came to nothing (a few times at most), published since `since` (YYYY-MM-DD), newest first; never an address another specialty's update was written from. */
  undecided(specialtyId: string, since: string, max: number): Promise<StoredFind[]>;
  byId(id: string): Promise<StoredFind | null>;
  settle(id: string, to: { state: 'skipped' | 'written' | 'failed' | 'new'; why: string; text?: string }): Promise<void>;
  /** The day's claim for a specialty, as the id of this run: null when it was claimed (and, unless `again`, however it ended). A claim left running since before `stale` is taken over. */
  claimDay(specialtyId: string, day: string, again: boolean, stale: Date, now: Date): Promise<string | null>;
  /** Taken to be written, now (`chosen`) or by a catch-up (`planned`). False: another run took it first, or it is written already, here or for another specialty. */
  take(id: string, as: 'chosen' | 'planned', why: string): Promise<boolean>;
  /** Read and passed over; one another run took meanwhile stays taken. */
  pass(ids: readonly string[], why: string): Promise<void>;
  /** Those of these addresses a catch-up may pick from: written up nowhere, taken by nobody, and never read and turned down. */
  pickable(specialtyId: string, urls: readonly string[]): Promise<StoredFind[]>;
  /** Which of these a catch-up picked. */
  caughtUp(ids: readonly string[]): Promise<ReadonlySet<string>>;
  /** Picked by a catch-up and still to be written, those never begun first; one whose writing was cut off many times is given up. */
  planned(specialtyId: string): Promise<StoredFind[]>;
  /** Its writing begins: counted, so that one that ends the server each time is not begun for ever. */
  begin(id: string): Promise<void>;
  /** Its writing never really began (the model was down): still picked, and not counted. */
  unbegin(id: string): Promise<void>;
  /** The catch-up stops for some minutes: how often it has that day. */
  pauseCatchUp(runId: string): Promise<number>;
  /** The specialty's catch-up for the day, as the id of this run: null when another has it, or it was done today. One left running since before `stale` is taken over. */
  claimCatchUp(specialtyId: string, day: string, stale: Date, now: Date): Promise<string | null>;
  renewCatchUp(runId: string, now: Date): Promise<boolean>;
  endCatchUp(runId: string, end: { state: 'done' | 'failed'; written: number; note: string }): Promise<void>;
  /** The run says it is still at work. False: another took the day over, so this one stops. */
  renewDay(runId: string, now: Date): Promise<boolean>;
  /** Only the run that holds the day ends it. */
  endDay(runId: string, end: { state: 'done' | 'failed'; found: number; written: number; note: string }): Promise<void>;
  days(max: number): Promise<EngineDay[]>;
}
export const FINDS = Symbol('UPDATE_FINDS');
