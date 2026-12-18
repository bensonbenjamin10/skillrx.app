/**
 * Port: when a doctor studied, for engagement's nudges (R1-211): reading (a moved place, a finished topic, listening),
 * answering a question, or rating a recall card. Implemented by study-activity.repository.ts.
 */
export interface StudyActivity {
  /** Each of these doctors' latest study moment; a doctor who never studied is left out. */
  lastActive(doctorIds: readonly string[]): Promise<Map<string, Date>>;
  /**
   * The moments these doctors studied in `[from, to)`, to the 15 minutes (each moment is the start of a 15-minute span
   * with study in it), per doctor in time order.
   */
  activeSpans(doctorIds: readonly string[], from: Date, to: Date): Promise<Map<string, Date[]>>;
}
export const STUDY_ACTIVITY = Symbol('STUDY_ACTIVITY');
