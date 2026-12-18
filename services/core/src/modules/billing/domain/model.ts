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
  /** The counting cursor: the end of the reading time counted so far, or where the session began (domain/meter.ts `countCharge`). */
  lastBeatAt: Date | null;
}

/** Where free time ran out in a topic on a day. */
export interface StoredStop {
  topicSlug: string;
  blockId: string;
  blockIndex: number;
}

/** A block and its place in the live note. */
export interface BlockAt {
  blockId: string;
  blockIndex: number;
}

/**
 * Reading time to charge in a topic: a beat from the reader, or the time since the cursor that a position save or a
 * new answer brings (R1-08 review H1). Both move the same cursor, so time is counted once whichever arrives first.
 */
export interface Charge {
  topicSlug: string;
  /** A beat's seconds; null for a position save or an answer, which claims no duration (domain/meter.ts `countCharge`). */
  claimedSeconds: number | null;
  /** Where free time ends in this topic if this charge uses up the day (capped: domain/meter.ts `stopIndex`). */
  stopAt: BlockAt;
  /** The reader's beat, kept once per id; null for a charge made by a position save or an answer (not stored). */
  beat: { id: string; blockId: string; mode: 'read' | 'listen' } | null;
}

/** An offline listening span, checked and on the server's clock, ready to charge (R1-25 P4). */
export interface PreparedSpan {
  id: string;
  topicSlug: string;
  blockId: string;
  start: Date;
  seconds: number;
  /** Where free time ends in the topic if this span uses up today: the block rule, capped by reach (review L1). */
  stopAt: BlockAt;
}

/** What a stored or a new span came to. */
export interface SpanResult {
  spanId: string;
  outcome: 'counted' | 'replayed' | 'dropped';
  countedSeconds: number;
  reason: 'no_day' | 'too_many' | 'overlap' | 'over_allowance' | null;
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

/** An open plan (active, or cancelled and still running to its period end). */
export interface ActiveEntitlement {
  plan: string;
  periodEnd: Date;
  source: 'store' | 'web' | 'grant';
  willRenew: boolean;
}
