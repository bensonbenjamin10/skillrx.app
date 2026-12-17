/**
 * Ports between learning, path and billing (spine step 12), owned by none of them so none imports another. All are
 * bound at the composition root (`app.module.ts`): READING_GATE and READING_ALLOWANCE to billing's
 * ReadingAccessService, READING_PLACES to learning's ReadingPlaceService.
 */

/** What learning tells the gate about a save or an answer it is about to record. */
export interface ReadingStep {
  topicSlug: string;
  /** The live note's block ids, in reading order. */
  blockIds: readonly string[];
  /** The block the save or answer is at (a warm-up answer counts as the note's first block). */
  atBlockId: string;
  /** The furthest block the server holds as reached in this topic before this step, if any. */
  furthestBlockId: string | null;
  /**
   * `listen` for a listen-place save (R1-25: built by P5): the stop follows billing's listen rule, which may run to the
   * end of the section (`sectionIds`, the note's level-1 headings, is then needed). Left out: reading's block rule.
   */
  mode?: 'read' | 'listen';
  sectionIds?: readonly string[];
}

/** The gate's answer: `metered` when this doctor's reading in this topic is counted (no plan, not the taster). */
export interface ReadingVerdict {
  metered: boolean;
}

/**
 * Port: may this doctor record progress here? Asked before every reading position and new answer is recorded. For a
 * metered topic it also charges the reading time since the doctor's counting cursor (the same clock the beats use),
 * then throws a typed AppError (402 METER_LIMIT) when the limit refuses the step.
 */
export interface ReadingGate {
  record(doctorId: string, step: ReadingStep, now?: Date): Promise<ReadingVerdict>;
  /**
   * Would each step be let through now, by the same rule as `record` (the taster, a plan, free time left, or no
   * further than where free time ran out or the furthest block reached)? Charges nothing and records nothing: a
   * concept's peek says "Opens tomorrow" when its home's block would not open (R1-20b).
   */
  opens(doctorId: string, steps: readonly ReadingStep[], now?: Date): Promise<boolean[]>;
  /** True when every step opens now whatever the place (a plan, or free time left today): `opens` need not be asked. */
  openEverywhere(doctorId: string, now?: Date): Promise<boolean>;
}
export const READING_GATE = Symbol('READING_GATE');

/** Port: the furthest block of the live note (`blockIds`) the server holds as reached by a doctor in a topic, or null. */
export interface ReadingPlaces {
  furthestBlockId(doctorId: string, topicSlug: string, blockIds: readonly string[]): Promise<string | null>;
}
export const READING_PLACES = Symbol('READING_PLACES');

/** How much a doctor may read in a day: everything (a plan), or the free reading time. */
export interface Allowance {
  entitled: boolean;
  freeMinutesPerDay: number;
}

/**
 * Port: the doctor's reading allowance now. Path asks it so that a doctor on free reading cannot set a day longer
 * than they can read (Your weeks, ADR-0018), and so that such a day is laid at what they can read; and the Library
 * asks which of its notes are metered (R1-186).
 */
export interface ReadingAllowance {
  allowance(doctorId: string, now?: Date): Promise<Allowance>;
  /**
   * Which notes this doctor's reading is metered in now, by the gate's own rule (`ReadingVerdict.metered`): none with
   * an open plan, else every note but the ones billing exempts (the taster). One read for any number of notes: the
   * Library asks once per answer and maps its rows over the predicate (R1-186).
   */
  metering(doctorId: string, now?: Date): Promise<(topicSlug: string) => boolean>;
}
export const READING_ALLOWANCE = Symbol('READING_ALLOWANCE');
