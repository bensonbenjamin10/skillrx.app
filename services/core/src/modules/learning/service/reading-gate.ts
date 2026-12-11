/** What learning tells the gate about a save or an answer it is about to record. */
export interface ReadingStep {
  topicSlug: string;
  /** The live note's block ids, in reading order. */
  blockIds: readonly string[];
  /** The block the save or answer is at (a warm-up answer counts as the note's first block). */
  atBlockId: string;
  /** The doctor's saved place in this topic before this save, if any. */
  savedBlockId: string | null;
}

/**
 * Port: may this doctor record progress here? Asked before every reading position and answer is recorded; throws a
 * typed AppError (402 METER_LIMIT) when not. Learning owns the question; billing's meter answers it (its
 * ReadingAccessService), bound at the composition root, so learning never imports billing.
 */
export interface ReadingGate {
  assertMayRecord(doctorId: string, step: ReadingStep, now?: Date): Promise<void>;
}
export const READING_GATE = Symbol('READING_GATE');
