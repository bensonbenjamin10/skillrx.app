import { z } from 'zod';
import { route } from './route';
import { DeletionRequest } from './account';
import { AdMeasurement, AdMeasurementAtSignIn, SessionAdMeasurement } from './ad-measurement';
import { ExpoPushToken } from './messaging';

/** A phone number in E.164: a plus, a country code, and the number. The app formats it before sending. */
export const PhoneE164 = z.string().regex(/^\+[1-9]\d{7,14}$/, 'phone must be in E.164, like +919812345678');

/**
 * The terms a doctor accepts when signing in. The server holds the current version and serves it at GET /v1/terms,
 * so a bump never strands an installed app: an older one gets TERMS_OUTDATED, fetches the new terms and retries.
 */
export const TERMS_VERSION = '2026-12-26';

export const Terms = z.object({
  version: z.string(),
  /** The hosted text of exactly this version. The app shows it before the doctor accepts. */
  url: z.url(),
});
export type Terms = z.infer<typeof Terms>;

export const CodeChannel = z.enum(['whatsapp', 'sms']);
export type CodeChannel = z.infer<typeof CodeChannel>;

/** Spine step 2: send a code. WhatsApp first; SMS when asked for, or when WhatsApp cannot deliver. */
/** `channel` left out: WhatsApp, or SMS when a recent WhatsApp code was never used. Given: exactly that channel. */
export const StartSignInBody = z.object({ phone: PhoneE164, channel: CodeChannel.optional() });
export type StartSignInBody = z.input<typeof StartSignInBody>;
export const StartSignInResponse = z.object({
  /** The channel the code actually went out on. */
  channel: CodeChannel,
  /** Seconds before "send again" is offered. */
  resendAfterSeconds: z.number().int().nonnegative(),
  /**
   * Channels the app offers as "Didn't get it? Send by …". WhatsApp reports success even when the number has no
   * WhatsApp, so after a WhatsApp send this is ['sms'], and a resend within 10 minutes goes by SMS on its own.
   */
  alternatives: z.array(CodeChannel),
});
export type StartSignInResponse = z.infer<typeof StartSignInResponse>;

/** Check the code. Signs in an existing doctor, or creates one. The terms shown on the screen are accepted here. */
export const VerifySignInBody = z.object({
  phone: PhoneE164,
  code: z.string().regex(/^\d{4,8}$/, 'code is 4 to 8 digits'),
  /** The terms version the app showed. Not the current one: TERMS_OUTDATED. */
  termsVersion: z.string().min(1),
  /** The notice's switch, sent by every build that shows ad measurement in the terms line (contracts/ad-measurement.ts). */
  adMeasurement: AdMeasurementAtSignIn.optional(),
});
export type VerifySignInBody = z.infer<typeof VerifySignInBody>;

export const DoctorSummary = z.object({
  id: z.uuid(),
  displayName: z.string().nullable(),
  /** True the first time this phone signs in: the app goes to onboarding. */
  isNew: z.boolean(),
});
export type DoctorSummary = z.infer<typeof DoctorSummary>;

/**
 * The web app sends this header with the value `web` on every call. On verify and refresh it asks the server to keep
 * the refresh token in an httpOnly cookie; a refresh or sign-out by that cookie is refused without it (with the page's
 * Origin, it is the CSRF check). Native apps never send it and keep the token in the body.
 */
export const CLIENT_HEADER = 'x-skillrx-client';
export const WEB_CLIENT = 'web';
/**
 * A harmless cookie, value `1`, that the API sets beside the web refresh cookie for the whole site (`Domain` from
 * core's SESSION_HINT_DOMAIN), and clears with it. It holds no token: it only lets the public website's header offer
 * "Open SkillRx" instead of Sign in and Start free (website plan v2, section 7). Never a reason to redirect.
 */
export const SESSION_HINT_COOKIE = 'skillrx_session_hint';

/** A signed-in session: a short access token and a rotating refresh token. */
export const Session = z.object({
  accessToken: z.string(),
  accessExpiresAt: z.iso.datetime(),
  /**
   * The next refresh token. Left out when the session was refreshed by the web cookie: the token then lives only in
   * that httpOnly cookie, where page script cannot read it.
   */
  refreshToken: z.string().optional(),
  refreshExpiresAt: z.iso.datetime(),
  doctor: DoctorSummary,
  /** The account's ad measurement choice (contracts/ad-measurement.ts); missing from a server one deploy behind. */
  adMeasurement: SessionAdMeasurement.optional(),
});
export type Session = z.infer<typeof Session>;

/**
 * Each refresh token works once. Using a spent one again signs out every device in that chain. Left out, the web
 * cookie is used instead (which needs the `x-skillrx-client: web` header and an allowed Origin).
 */
export const RefreshBody = z.object({ refreshToken: z.string().min(20).optional() });
export type RefreshBody = z.infer<typeof RefreshBody>;

/**
 * Sign-out: the refresh token (or the web cookie), and this install's push token when it has one, so the device stops
 * getting the doctor's reminders (messaging forgets the token).
 */
export const SignOutBody = RefreshBody.extend({ pushToken: ExpoPushToken.optional() });
export type SignOutBody = z.infer<typeof SignOutBody>;
export const SignOutResponse = z.object({ ok: z.literal(true) });
export type SignOutResponse = z.infer<typeof SignOutResponse>;

/** `admin`: the doctor's phone is in the server's ADMIN_PHONES, checked on every request. Everyone else is `doctor`. */
export const Role = z.enum(['doctor', 'admin']);
export type Role = z.infer<typeof Role>;

export const Me = z.object({
  id: z.uuid(),
  phone: PhoneE164,
  displayName: z.string().nullable(),
  /** Professional credentials an admin recorded ("MD"), shown after the name where Rx names a reviewer. */
  credentials: z.string().nullable(),
  /** How Rx names this doctor on a trust line they sign ("A. Rao, MD"); null until they have a display name. */
  publicName: z.string().nullable(),
  termsVersion: z.string().nullable(),
  role: Role,
  /**
   * An open request to delete this account (contracts/account.ts), else null. While it is set the app shows only
   * "Keep your account?" (Keep, or Sign out), before any other screen. Read as null when the answer has no such field,
   * so an app built with this contract still opens against a server one deploy behind.
   */
  deletion: DeletionRequest.nullable().default(null),
  /**
   * The account's ad measurement choice (D-70). Missing or null until the server keeps it, so an app built with this
   * contract still opens against a server one deploy behind (Me then shows no row).
   */
  adMeasurement: AdMeasurement.nullable().optional(),
});
export type Me = z.infer<typeof Me>;

/** The longest name Rx keeps; the app's name field stops here too. */
export const DISPLAY_NAME_MAX = 60;

/**
 * What a doctor asked Rx to call them (board "Where you stand"). Trimmed; 1 to 60 characters; one line of printable
 * text (no control, format or private-use characters: no newlines, tabs or invisible marks).
 */
export const UpdateMeBody = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, { message: 'tell Rx what to call you', abort: true })
      .max(DISPLAY_NAME_MAX)
      .regex(/^[^\p{C}]+$/u, 'a name is one line of plain text'),
  })
  .strict();
export type UpdateMeBody = z.input<typeof UpdateMeBody>;

/** Credentials as the trust line shows them after a reviewer's name ("MD", "MD, DNB"): one line, up to 60. */
export const DoctorCredentials = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^[^\p{C}]+$/u, 'credentials are one line of plain text');

/** Admin: set (or clear, with null) a doctor's credentials. Only an admin can; a doctor cannot set their own. */
export const SetCredentialsBody = z.object({ credentials: DoctorCredentials.nullable() }).strict();
export type SetCredentialsBody = z.infer<typeof SetCredentialsBody>;
export const DoctorIdParams = z.object({ id: z.uuid() }).strict();
/** A doctor as an admin sees them. `publicName`: how Rx names them on a trust line; null until they have a display name. */
export const AdminDoctor = z.object({ id: z.uuid(), displayName: z.string().nullable(), credentials: z.string().nullable(), publicName: z.string().nullable() });
export type AdminDoctor = z.infer<typeof AdminDoctor>;

export const identityRoutes = {
  startSignIn: route({ method: 'POST', path: '/v1/auth/start', body: StartSignInBody, response: StartSignInResponse }),
  verifySignIn: route({ method: 'POST', path: '/v1/auth/verify', body: VerifySignInBody, response: Session }),
  refresh: route({ method: 'POST', path: '/v1/auth/refresh', body: RefreshBody, response: Session }),
  signOut: route({ method: 'POST', path: '/v1/auth/sign-out', body: SignOutBody, response: SignOutResponse }),
  terms: route({ method: 'GET', path: '/v1/terms', response: Terms }),
  me: route({ method: 'GET', path: '/v1/me', response: Me, auth: true }),
  updateMe: route({ method: 'PATCH', path: '/v1/me', body: UpdateMeBody, response: Me, auth: true }),
  /** Admin: one doctor as the admin sees them (the connector's credentials preview shows who and what they have now). */
  getDoctor: route({ method: 'GET', path: '/v1/admin/doctors/:id', params: DoctorIdParams, response: AdminDoctor, admin: true }),
  setCredentials: route({
    method: 'PUT',
    path: '/v1/admin/doctors/:id/credentials',
    params: DoctorIdParams,
    body: SetCredentialsBody,
    response: AdminDoctor,
    admin: true,
  }),
} as const;

/**
 * What a doctor types in the number field, as E.164, or null if it is not a mobile number. Release 1 is India only:
 * 10 digits starting 6–9, with an optional leading 0, 91 or +91, and any spaces or dashes.
 */
export function indianMobileToE164(typed: string): string | null {
  let d = typed.replace(/[\s\-().]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

/** +919876543210 → "+91 98765 43210", for showing a number back to the doctor. */
export function formatIndianMobile(e164: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}
