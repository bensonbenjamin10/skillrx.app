import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { normalisePhone, VERIFICATION, type VerificationPort } from '../modules/identity';
import { log } from '../platform/log';
import { DevVerificationAdapter } from './dev/dev-verification.adapter';
import { ReviewVerificationAdapter } from './review/review-verification.adapter';
import { TwilioVerifyAdapter } from './twilio/twilio-verify.adapter';

/** The code the local dev sender accepts. Local runs and the integration tests only. */
export const LOCAL_DEV_CODE = '000000';

/**
 * Twilio when configured; otherwise the dev sender, local only (env.ts refuses staging and production without Twilio).
 * With REVIEW_SIGN_IN_PHONE and REVIEW_SIGN_IN_CODE set, that one number signs in with that one code (store review).
 */
export function verificationFor(env: Env): VerificationPort {
  const sender = senderFor(env);
  if (!env.REVIEW_SIGN_IN_PHONE || !env.REVIEW_SIGN_IN_CODE) return sender;
  // The route normalises every number first; a configured number it would rewrite or refuse could never match.
  if (normalisePhone(env.REVIEW_SIGN_IN_PHONE) !== env.REVIEW_SIGN_IN_PHONE)
    throw new Error('Invalid environment: REVIEW_SIGN_IN_PHONE (not a mobile number in canonical E.164, as sign-in reads it)');
  log.warn('REVIEW_SIGN_IN_ON', 'the store review sign-in is on for one configured number');
  return new ReviewVerificationAdapter(sender, env.REVIEW_SIGN_IN_PHONE, env.REVIEW_SIGN_IN_CODE);
}

function senderFor(env: Env): VerificationPort {
  if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_VERIFY_SERVICE_SID) {
    return new TwilioVerifyAdapter({
      accountSid: env.TWILIO_ACCOUNT_SID,
      authToken: env.TWILIO_AUTH_TOKEN,
      serviceSid: env.TWILIO_VERIFY_SERVICE_SID,
    });
  }
  if (env.APP_ENV !== 'local') throw new Error(`Twilio is required in ${env.APP_ENV}`);
  log.warn('DEV_CODE_SENDER_ACTIVE', 'sign-in codes use the local dev sender');
  return new DevVerificationAdapter(LOCAL_DEV_CODE);
}

export const verificationProvider: Provider = { provide: VERIFICATION, inject: [ENV], useFactory: verificationFor };
