import { z } from 'zod';
import { AccountPlan } from './account';
import { Entitlement } from './checkout';
import { route } from './route';

/**
 * An admin gives a plan to an account (R1-185, spine step "subscribe"): the account named by its number gets a
 * configured plan for a set time, as an entitlement with source `grant`, so the meter, access and "Your plan" treat it
 * exactly like a paid plan. For testing on staging (Benson, 16 Dec 2026), where no gateway is configured. Off in
 * production unless ADMIN_GRANTS_ENABLED says so: `GRANTS_OFF`. Taken back by its owner through the revoke route.
 * Every grant and revoke is recorded with the admin, the reason and the trace id (`billing.grant_audit`).
 */

/** The longest a grant may run from now: two years. */
export const GRANT_MAX_DAYS = 731;

/** Admin: find the account by its number, as typed (India's 10 digits, or + or 00 and the country code). */
export const AdminGrantPreviewBody = z.object({ phone: z.string().trim().min(1).max(40) }).strict();
export type AdminGrantPreviewBody = z.infer<typeof AdminGrantPreviewBody>;

/** A grant still open (running, or set to start later), as the card lists it. */
export const AdminOpenGrant = z.object({
  id: z.uuid(),
  plan: z.string(),
  planName: z.string(),
  periodStart: z.iso.datetime(),
  periodEnd: z.iso.datetime(),
});
export type AdminOpenGrant = z.infer<typeof AdminOpenGrant>;

/** Admin: who the number belongs to, what they have now, and what can be granted. Nothing is written. */
export const AdminGrantPreview = z.object({
  doctorId: z.uuid(),
  displayName: z.string().nullable(),
  phoneLast4: z.string(),
  /** False on a server where grants are off: a grant would answer GRANTS_OFF. */
  grantsEnabled: z.boolean(),
  /** True while the account is set to be deleted: nothing is granted to it (ACCOUNT_CLOSING). */
  closing: z.boolean(),
  /** The configured plans, each with the end a grant of one period from now would have. */
  plans: z.array(z.object({ id: z.string(), name: z.string(), period: z.enum(['month', 'year']), defaultEndsAt: z.iso.datetime() })),
  /** The open plan that decides access now, as the app reads it. */
  entitlement: Entitlement,
  /** Me's "Your plan" row, as the app reads it. */
  yourPlan: AccountPlan.nullable(),
  /** Grants that are open now or set to start later: what the revoke route ends. */
  grants: z.array(AdminOpenGrant),
});
export type AdminGrantPreview = z.infer<typeof AdminGrantPreview>;

export const AdminGrantReason = z.string().trim().min(3).max(300);

/**
 * Admin: grant `plan` from now to `endsAt`. `grantId` (fixed when the card is made) makes a repeat of the same grant
 * change nothing. 404 no such account or plan; 400 an end not in the future or past GRANT_MAX_DAYS; 409 ACCOUNT_CLOSING;
 * 403 GRANTS_OFF.
 */
export const AdminGrantBody = z.object({ grantId: z.uuid(), plan: z.string().min(1).max(40), endsAt: z.iso.datetime(), reason: AdminGrantReason }).strict();
export type AdminGrantBody = z.infer<typeof AdminGrantBody>;

/** Admin: end every open grant of the account now. Paid plans are not touched. */
export const AdminRevokeGrantBody = z.object({ reason: AdminGrantReason }).strict();
export type AdminRevokeGrantBody = z.infer<typeof AdminRevokeGrantBody>;

/** What a grant or revoke did, and what the account has after it. */
export const AdminGrantResult = z.object({
  /** `granted`; `already` (this grantId was granted before: nothing changed); `revoked` (`ended` grants ended); `none` (no open grant). */
  outcome: z.enum(['granted', 'already', 'revoked', 'none']),
  ended: z.number().int().nonnegative(),
  entitlement: Entitlement,
  yourPlan: AccountPlan.nullable(),
});
export type AdminGrantResult = z.infer<typeof AdminGrantResult>;

const DoctorIdParams = z.object({ id: z.uuid() });

export const adminGrantRoutes = {
  adminGrantPreview: route({ method: 'POST', path: '/v1/admin/plan-grants/preview', body: AdminGrantPreviewBody, response: AdminGrantPreview, admin: true }),
  adminGrant: route({ method: 'POST', path: '/v1/admin/doctors/:id/plan-grants', params: DoctorIdParams, body: AdminGrantBody, response: AdminGrantResult, admin: true }),
  adminRevokeGrants: route({ method: 'POST', path: '/v1/admin/doctors/:id/plan-grants/revoke', params: DoctorIdParams, body: AdminRevokeGrantBody, response: AdminGrantResult, admin: true }),
} as const;
