/** Port: the day's count of typed requests Rx read for a doctor (Plan with Rx, `say`). Implemented by plan-says.repository.ts. */
export interface PlanSays {
  /**
   * Counts one more request on the doctor's reading day, unless the day already holds `max`: true when it was
   * counted. A new day starts from one. One statement, so two requests at once cannot both take the last place.
   */
  take(doctorId: string, day: string, max: number): Promise<boolean>;
}
export const PLAN_SAYS = Symbol('PLAN_SAYS');
