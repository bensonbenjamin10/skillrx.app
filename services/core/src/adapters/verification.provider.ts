import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { VERIFICATION, type VerificationPort } from '../modules/identity';
import { log } from '../platform/log';
import { DevVerificationAdapter } from './dev/dev-verification.adapter';
import { TwilioVerifyAdapter } from './twilio/twilio-verify.adapter';

/** Twilio when configured; otherwise the dev sender. env.ts has already refused the dev sender in production. */
export function verificationFor(env: Env): VerificationPort {
  if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_VERIFY_SERVICE_SID) {
    return new TwilioVerifyAdapter({
      accountSid: env.TWILIO_ACCOUNT_SID,
      authToken: env.TWILIO_AUTH_TOKEN,
      serviceSid: env.TWILIO_VERIFY_SERVICE_SID,
    });
  }
  if (env.APP_ENV === 'production') throw new Error('Twilio is required in production');
  // env.ts makes staging set its own code; only a local run may use the well-known one.
  const code = env.DEV_VERIFICATION_CODE ?? (env.APP_ENV === 'local' ? '000000' : null);
  if (!code) throw new Error('DEV_VERIFICATION_CODE is required outside local');
  log.warn('DEV_CODE_SENDER_ACTIVE', `sign-in codes use the dev sender (${env.APP_ENV}); run one replica`);
  return new DevVerificationAdapter(code);
}

export const verificationProvider: Provider = { provide: VERIFICATION, inject: [ENV], useFactory: verificationFor };
