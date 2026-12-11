/**
 * Ports between learning and billing (spine step 12), owned by neither so neither imports the other. Both are bound at
 * the composition root (`app.module.ts`): READING_GATE to billing's ReadingAccessService, READING_PLACES to learning's
 * ReadingPlaceService.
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
}
export const READING_GATE = Symbol('READING_GATE');

/** Port: the furthest block of the live note (`blockIds`) the server holds as reached by a doctor in a topic, or null. */
export interface ReadingPlaces {
  furthestBlockId(doctorId: string, topicSlug: string, blockIds: readonly string[]): Promise<string | null>;
}
export const READING_PLACES = Symbol('READING_PLACES');
