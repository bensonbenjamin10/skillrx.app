import type { DayWindow } from './day';

/** A doctor's reading day as stored, with its allowance (the sum of its credits). */
export interface StoredDay {
  id: string;
  doctorId: string;
  localDate: string;
  timezone: string;
  startsAt: Date;
  endsAt: Date;
  usedSeconds: number;
  allowanceSeconds: number;
  /** The counting cursor: the end of the reading time counted so far (domain/meter.ts `clampBeat`). */
  lastBeatAt: Date | null;
}

/** Where free time ran out in a topic on a day. */
export interface StoredStop {
  topicSlug: string;
  blockId: string;
  blockIndex: number;
}

/** A beat as the reader sent it, with its block's place in the live note. */
export interface Beat {
  id: string;
  topicSlug: string;
  blockId: string;
  blockIndex: number;
  claimedSeconds: number;
}

/** What to do with a beat on the day it falls in (decided by the service, applied by the store in one transaction). */
export interface BeatDecision {
  counted: number;
  cursor: Date;
  /** Record where free time ran out: this beat used it up. */
  stop: boolean;
}

/** How to open a day when the doctor has none running: its window, and the free seconds to credit it. */
export interface DayOpening {
  window: DayWindow;
  freeSeconds: number;
}

/** An active plan. */
export interface ActiveEntitlement {
  plan: string;
  periodEnd: Date;
  source: string;
}
