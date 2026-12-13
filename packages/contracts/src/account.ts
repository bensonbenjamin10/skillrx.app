import { z } from 'zod';
import { route } from './route';

/**
 * Delete my account (LEDGER R1-43, ADR-0019; boards "Delete my account"). The doctor asks from Me; every device is
 * signed out; for `windowDays` days a sign-in lands on "Keep your account?"; on the date the server deletes by
 * itself. The app never computes a date: it shows the ones the server sends.
 */

/** A calendar date, YYYY-MM-DD. */
const Day = z.iso.date();

/** An open request, as the screens show it. */
export const DeletionRequest = z.object({
  requestedAt: z.iso.datetime(),
  /** The date the account is deleted on ("on 12 January 2027"). The deletion runs that day, never before it. */
  dueOn: Day,
  /**
   * Whole days from today (in the doctor's zone) to `dueOn`, never below 0. The chip on "Keep your account?": 2 or
   * more "N days left"; 1 "Last day to keep it"; 0 "Last chance to keep it" (Keep still works until the deletion runs).
   */
  daysLeft: z.number().int().nonnegative(),
});
export type DeletionRequest = z.infer<typeof DeletionRequest>;

/** The doctor's plan as the delete screen needs it: who bills it, whether it goes on charging, and until when it is paid. */
export const AccountPlan = z.object({
  name: z.string(),
  /** `web`: paid on the website (the time left is not refunded). `store`: billed by a store. `grant`: given by support. */
  source: z.enum(['web', 'store', 'grant']),
  /** Which store bills it; null for a web plan or a grant, and for a store plan bought before the store was recorded. */
  store: z.enum(['app_store', 'play_store']).nullable(),
  /** True for a store plan that renews: deleting the account does not cancel it, the doctor cancels it in the store. */
  willRenew: z.boolean(),
  /** The last moment that is paid for (plans queued one after another are one answer, with the last one's end). */
  paidUntil: z.iso.datetime(),
});
export type AccountPlan = z.infer<typeof AccountPlan>;

/** The delete screen's one read. */
export const AccountDeletion = z.object({
  /** Days between the ask and the deletion (30; 0 when the server deletes at once, and then there is no Keep). */
  windowDays: z.number().int().nonnegative(),
  /** The date a request made now would get. */
  wouldBeDueOn: Day,
  request: DeletionRequest.nullable(),
  plan: AccountPlan.nullable(),
  /**
   * True for an account that holds the admin role now: it cannot be deleted here (the ask answers
   * ACCOUNT_HAS_DUTIES). The screen shows the strip and turns the button off.
   */
  duties: z.boolean(),
});
export type AccountDeletion = z.infer<typeof AccountDeletion>;

/**
 * The ask. `requestId` is made by the app once per tap of "Delete my account" and sent again on a retry, so an
 * answer that was lost is given again (the session is already ended by then; the access token still works for its
 * last minutes).
 */
export const RequestDeletionBody = z.object({ requestId: z.uuid() }).strict();
export type RequestDeletionBody = z.infer<typeof RequestDeletionBody>;
/** What was recorded. Any ask while a request stands answers that request, unchanged. */
export const RequestDeletionResponse = z.object({ requestedAt: z.iso.datetime(), dueOn: Day });
export type RequestDeletionResponse = z.infer<typeof RequestDeletionResponse>;

export const KeepAccountResponse = z.object({ kept: z.literal(true) });
export type KeepAccountResponse = z.infer<typeof KeepAccountResponse>;

export const accountRoutes = {
  /** Gone already (an old token in its last minutes): ACCOUNT_DELETED. */
  deletion: route({ method: 'GET', path: '/v1/account/deletion', response: AccountDeletion, auth: true }),
  /**
   * Records the request and signs out every device (the web cookie is cleared). An admin: ACCOUNT_HAS_DUTIES, and
   * nothing changes. The plan, the data and the reminders' settings stay as they are until the date; reminders are
   * not sent meanwhile.
   */
  requestDeletion: route({ method: 'POST', path: '/v1/account/deletion', body: RequestDeletionBody, response: RequestDeletionResponse, auth: true }),
  /** Cancels the request: `{ kept: true }`, also when there was none. Once the deletion has started: ACCOUNT_DELETED, and the app signs out to Welcome. */
  keepAccount: route({ method: 'POST', path: '/v1/account/deletion/keep', response: KeepAccountResponse, auth: true }),
} as const;
