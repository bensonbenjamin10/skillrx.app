/** The most each count may reach in a day. */
export interface DemoCaps {
  visitor: number;
  address: number;
  all: number;
}

/**
 * A call taken from the day: the visitor's and the day's counts after it. Or refused: whose share was used up (the
 * first in the order visitor, address, all), with the visitor's count as it stands. A refusal counts nothing.
 */
export type DemoTake = { ok: true; visitor: number; all: number } | { ok: false; cap: 'visitor' | 'address' | 'all'; visitor: number };

/** The website demo's counts (ADR-0021): per India day, under keyed hashes. The only state the demo keeps. */
export interface RxDemo {
  /** Counts one call against the visitor, the address and the day, all three or none. */
  take(day: string, keys: { visitor: string; address: string }, caps: DemoCaps): Promise<DemoTake>;
  /** Gives the visitor one back on that day (the model failed). Never below 0; the address and the day keep theirs. */
  giveBack(day: string, visitorKey: string): Promise<void>;
  /** Deletes every count of a day before `day`; says how many rows went. */
  purge(day: string): Promise<number>;
}
export const RX_DEMO = Symbol('RX_DEMO');
