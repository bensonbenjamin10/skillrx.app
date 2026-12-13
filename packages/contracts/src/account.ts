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

/**
 * Admin (the connector's tools, ADR-0004): deletions asked for, and one started or withdrawn for a doctor who asked
 * the team from their own number. The same wait and the same rules as the doctor's own ask.
 */

/**
 * Admin: find the account by its number, as typed (any spacing; India's 10 digits, or + or 00 and the country code).
 * In the body, never a URL. The server judges the number: one that is not a mobile number answers VALIDATION_FAILED.
 */
export const AdminDeletionPreviewBody = z.object({ phone: z.string().trim().min(1).max(40) }).strict();
export type AdminDeletionPreviewBody = z.infer<typeof AdminDeletionPreviewBody>;

/** Admin: who the number belongs to and what a deletion would mean, before anything is recorded. */
export const AdminDeletionPreview = z.object({
  doctorId: z.uuid(),
  displayName: z.string().nullable(),
  /** The last four digits of the number, so the card can say which account without printing the number. */
  phoneLast4: z.string(),
  deletion: AccountDeletion,
  /** Who made the request that stands (`deletion.request`): the doctor in the app, or an admin for them. Null with no request. */
  requestedBy: z.enum(['doctor', 'admin']).nullable(),
});
export type AdminDeletionPreview = z.infer<typeof AdminDeletionPreview>;

export const AdminErasure = z.object({
  doctorId: z.uuid(),
  /** While the account still exists: the name the doctor set and the number's last four digits. Null once deleted. */
  doctor: z.object({ displayName: z.string().nullable(), phoneLast4: z.string() }).nullable(),
  requestedAt: z.iso.datetime(),
  requestedBy: z.enum(['doctor', 'admin']),
  dueOn: Day,
  /**
   * `pending`: waiting for its date. `held`: the date has come but the account is an admin's (remove the role).
   * `stuck`: the date passed 10 minutes ago and the deletion has not started (the tick is off or failing: see the
   * log, `ERASURE_TICK_OFF`, `ERASURE_TICK_FAILED`, `ERASURE_BEGIN_FAILED`). `erasing`: deleted, the second pass
   * still to come. `overdue`: the second pass is 10 minutes late (`ERASURE_PASS_FAILED` names the context, or the
   * tick is not running). `finished`: done.
   */
  state: z.enum(['pending', 'held', 'stuck', 'erasing', 'overdue', 'finished']),
  finishedAt: z.iso.datetime().nullable(),
});
export type AdminErasure = z.infer<typeof AdminErasure>;

/**
 * Admin: every open request, earliest date first, then those finished in the last 30 days, latest first. At most 200
 * rows; `more` says the list was cut there.
 */
export const AdminErasures = z.object({ windowDays: z.number().int().nonnegative(), erasures: z.array(AdminErasure), more: z.boolean() });
export type AdminErasures = z.infer<typeof AdminErasures>;

const DoctorIdParams = z.object({ id: z.uuid() });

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
  /** Admin: the requests on record. */
  adminErasures: route({ method: 'GET', path: '/v1/admin/account-deletions', response: AdminErasures, admin: true }),
  /** Admin: the account behind a number and what deleting it would mean. No account has it: NOT_FOUND. */
  adminPreview: route({ method: 'POST', path: '/v1/admin/account-deletions/preview', body: AdminDeletionPreviewBody, response: AdminDeletionPreview, admin: true }),
  /** Admin: the doctor's ask, made for them (recorded as the admin's). The same answers as the doctor's own route. */
  adminRequest: route({ method: 'POST', path: '/v1/admin/doctors/:id/deletion', params: DoctorIdParams, body: RequestDeletionBody, response: RequestDeletionResponse, admin: true }),
  /**
   * Admin: withdraws a request that an admin made and that is still waiting. A request the doctor made in the app is
   * theirs alone to withdraw: CONFLICT. Once the deletion has started: ACCOUNT_DELETED.
   */
  adminKeep: route({ method: 'POST', path: '/v1/admin/doctors/:id/deletion/keep', params: DoctorIdParams, response: KeepAccountResponse, admin: true }),
} as const;
