import { z } from 'zod';
import { DailyMinutes } from './curriculum';
import { route } from './route';

/**
 * Her own dates on the Plans page (R1-301): where free reading ends the notes, where more time a day would, and the
 * exam. Every date is the planner's over her live notes, and every sentence is the server's, so the page never
 * promises a finish her plan does not hold.
 */
export const FinishAt = z.object({ minutes: z.number().int().positive(), by: z.iso.date(), after: z.boolean() });
export type FinishAt = z.infer<typeof FinishAt>;

export const PlanFinishes = z.object({
  /** Today in the doctor's zone: where the road starts. */
  today: z.iso.date(),
  exam: z.object({ name: z.string(), date: z.iso.date() }),
  /** Her daily time as saved. */
  dailyMinutes: DailyMinutes,
  /** What free reading comes to: `enough` finishes before the exam, `slow` does not, `short`: does not, and she planned more. */
  kind: z.enum(['enough', 'slow', 'short']),
  title: z.string(),
  free: FinishAt,
  /** Each daily time a plan can hold beyond free reading, in order, with its own sentence under the title. */
  withPlan: z.array(FinishAt.extend({ minutes: DailyMinutes, line: z.string() })).min(1),
  /** The time chosen as the page opens. */
  suggested: DailyMinutes,
});
export type PlanFinishes = z.infer<typeof PlanFinishes>;

/** Null: nothing to show (a plan is open, setup is not finished, nothing is left to read, or there is no free reading). */
export const PlanFinishesResponse = z.object({ finishes: PlanFinishes.nullable() });
export type PlanFinishesResponse = z.infer<typeof PlanFinishesResponse>;

export const pathFinishesRoutes = {
  planFinishes: route({ method: 'GET', path: '/v1/path/finishes', response: PlanFinishesResponse, auth: true }),
} as const;
