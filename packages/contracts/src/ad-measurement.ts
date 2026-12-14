import { z } from 'zod';
import { route } from './route';

/**
 * Ad measurement (D-68, D-70; boards AdOn*): on unless the doctor turns it off. The server tells Meta and Google when
 * she signs up, finishes her first note, pays or gets a refund, only while her choice is on when each event is sent.
 * The words she agreed to are the app's; the notice's version names them.
 */

/** The version of the notice and terms line the app shows. A change in substance is a new version (server rule 8). */
export const AD_NOTICE_VERSION = '2026-12-14';

/**
 * A notice's version or an app's version as the proof of her choice keeps it: letters, digits and `. + _ -`, 40 at the
 * most ("2026-12-14", "1.4.0+52", "unknown"). Nothing else is stored beside her choice, so nothing else is taken.
 */
export const AdLabel = z.string().regex(/^[0-9A-Za-z.+_-]{1,40}$/, 'letters, digits and . + _ - only, 40 at the most');

/**
 * What the sign-in screens send with the code (server rule 2). `allowed`: the notice's switch; `touched`: whether she
 * moved it; `notice`: the version she was shown; `app`: the app's version. A new account takes `allowed`; an account
 * that exists only ever takes `false` from sign-in; an older build sends nothing, and a new account then starts off.
 * Not strict: a key a newer build adds is dropped by an older server, never a refused sign-in.
 */
export const AdMeasurementAtSignIn = z.object({ allowed: z.boolean(), touched: z.boolean(), notice: AdLabel, app: AdLabel });
export type AdMeasurementAtSignIn = z.infer<typeof AdMeasurementAtSignIn>;

/**
 * The account's choice as the app shows it (Me's row and screen). `firstNoteDone` picks the Me screen's lede: the
 * server says which, the app never works it out.
 */
export const AdMeasurement = z.object({ allowed: z.boolean(), firstNoteDone: z.boolean() });
export type AdMeasurement = z.infer<typeof AdMeasurement>;

/**
 * Me's switch: the value itself, never a flip; the same value twice is not an error (server rule 4). `notice`: the
 * version she was shown, kept in the add-only history with every change, as is `app` (the app's version; optional only
 * because the first build of the screen did not send it). Turning it on under a notice version the server does not know
 * is VALIDATION_FAILED on `notice`: without the words she saw there is no yes to keep. Off is always taken.
 */
export const SetAdMeasurementBody = z.object({ allowed: z.boolean(), notice: AdLabel, app: AdLabel.optional() });
export type SetAdMeasurementBody = z.infer<typeof SetAdMeasurementBody>;

/** What the session and refresh answers carry beside the tokens (server rule 3); missing from a server one deploy behind. */
export const SessionAdMeasurement = z.object({ allowed: z.boolean() });

export const adMeasurementRoutes = {
  set: route({ method: 'PUT', path: '/v1/me/ad-measurement', body: SetAdMeasurementBody, response: AdMeasurement, auth: true }),
} as const;
