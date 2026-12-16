import { z } from 'zod';

/**
 * Every failure the API returns carries a typed code (CLAUDE.md §3 rule 8). Clients branch on `code`, never on
 * `message`. Add a code here before you throw it.
 */
export const ErrorCode = z.enum([
  'VALIDATION_FAILED',
  'NOT_FOUND',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'CONFLICT',
  /** The sign-in code is wrong. The doctor may try again. */
  'CODE_INVALID',
  /** The sign-in code expired or was tried too often. The doctor asks for a new one. */
  'CODE_EXPIRED',
  /** The app showed older terms than the current ones. It fetches GET /v1/terms, shows them, and retries. */
  'TERMS_OUTDATED',
  /** Sending timed out; the code may still arrive. The app goes to the code screen and offers a resend. */
  'CODE_DELAYED',
  /** Finish before the doctor's saved place reached the end of the note. The app saves its place at the end, then finishes. */
  'TOPIC_NOT_READ',
  /**
   * Today's free reading is used up and this reading position or answer is past the block the doctor was in when it
   * ran out. The app shows the plans; the place already saved stays.
   */
  'METER_LIMIT',
  'RATE_LIMITED',
  /** Today's Rx answers are used up (RX_ASKS_PER_DAY). The app says when Rx is back; reading is not affected. */
  'RX_DAILY_LIMIT',
  /**
   * The website's Ask Rx demo (ADR-0021): today's answers are used up, for this visitor (`cap: 'visitor'`) or for
   * everyone (`cap: 'shared'`). The site shows its stored example. `left` is what the visitor still has today.
   */
  'DEMO_LIMIT',
  /** The doctor already has the most labels (SAVED_LABELS_MAX). They delete one to add another. */
  'LABEL_LIMIT',
  /** The doctor already has the most saved items (SAVED_ITEMS_MAX). They remove one to save another. */
  'SAVED_LIMIT',
  /** The doctor already has the most typed notes on this note (SECTION_NOTES_PER_TOPIC_MAX). They delete one to add another. */
  'NOTES_LIMIT',
  /** The doctor already has the most videos and lessons waiting in Watch later (WATCH_LATER_MAX). She removes or watches one to add another. */
  'WATCH_LATER_LIMIT',
  /**
   * A recall card that is held back and cannot be rated: its topic is not live (withdrawn), the doctor suspended it, or a
   * corrected answer key retired it. The app drops the card from the session and moves on.
   */
  'CARD_HELD_BACK',
  /**
   * A payment's signature did not match (a forged or altered checkout result, or a webhook not from the gateway).
   * Nothing was granted. The app shows the payment as failed.
   */
  'PAYMENT_INVALID',
  /** Checkout is not configured on this server (no gateway keys). The app shows "Checkout opens soon". */
  'CHECKOUT_UNAVAILABLE',
  /**
   * A web purchase while the doctor's App Store or Google Play plan is open and renewing: it would charge twice. The app
   * says the store plan already covers everything and where to manage it.
   */
  'STORE_PLAN_ACTIVE',
  /**
   * A video is still being prepared by its host (Stream encoding). The app shows the poster and "Video coming soon",
   * and asks again later.
   */
  'VIDEO_NOT_READY',
  /**
   * A part of a YouTube lecture asked for by an app that does not know parts (R1-105): it would play the lecture from
   * its start. Nothing played. The screen says: "Update the app to play this clip."
   */
  'VIDEO_NEEDS_UPDATE',
  /**
   * Delete my account, asked by an account that holds the admin role now. Nothing changed. The screen says: "An admin
   * account cannot be deleted here. Ask the SkillRx team to remove its admin role first."
   */
  'ACCOUNT_HAS_DUTIES',
  /** The account's deletion has started or is done (an old token in its last minutes). The app signs out to Welcome. */
  'ACCOUNT_DELETED',
  /** A purchase while a request to delete the account is open. The doctor keeps the account first. */
  'ACCOUNT_CLOSING',
  /**
   * Your weeks (Plan with Rx): the settings changed since the version the app sent (another device, or a switch of
   * goal). Nothing was written. The app reads `GET /v1/path/weeks` again and shows what stands.
   */
  'PLAN_CHANGED',
  /**
   * Your weeks: what the doctor asked to read first is no longer waiting (already read, or its note is withdrawn).
   * Nothing was written. The app reads `GET /v1/path/weeks` again.
   */
  'WEEKS_STALE',
  /** Your weeks: a day was raised above what free reading allows. Nothing was written. The app shows the plans. */
  'NEEDS_SUBSCRIPTION',
  /**
   * An admin's grant of a plan (R1-185) on a server where grants are off (production, unless ADMIN_GRANTS_ENABLED
   * says otherwise). Nothing was granted. The connector says so; no learner screen calls these routes.
   */
  'GRANTS_OFF',
  'DEPENDENCY_UNAVAILABLE',
  'INTERNAL',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const ApiError = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
    traceId: z.string(),
    /** VALIDATION_FAILED on a structured body (a content import): one entry per problem, with the path to fix. */
    issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
    /** CODE_INVALID: tries this device's network has left at this code ("2 tries left"). 0 means locked out for now. */
    triesLeft: z.number().int().nonnegative().optional(),
    /** A lockout (RATE_LIMITED, or CODE_INVALID with no tries left): seconds until it may try again. */
    retryAfterSeconds: z.number().int().positive().optional(),
    /** DEMO_LIMIT: answers the visitor has left today, and whose share ran out (also the waitlist's RATE_LIMITED, ADR-0022). */
    left: z.number().int().nonnegative().optional(),
    cap: z.enum(['visitor', 'shared']).optional(),
  }),
});
export type ApiError = z.infer<typeof ApiError>;

/** The header that carries the trace id on every request and response. */
export const TRACE_HEADER = 'x-trace-id';
