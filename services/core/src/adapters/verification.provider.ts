import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { VERIFICATION, type VerificationPort } from '../modules/identity';
import { log } from '../platform/log';
import { DevVerificationAdapter } from './dev/dev-verification.adapter';
import { TwilioVerifyAdapter } from './twilio/twilio-verify.adapter';

/** The code the local dev sender accepts. Local runs and the integration tests only. */
export const LOCAL_DEV_CODE = '000000';

/** Twilio when configured; otherwise the dev sender, local only (env.ts refuses staging and production without Twilio). */
export function verificationFor(env: Env): VerificationPort {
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
