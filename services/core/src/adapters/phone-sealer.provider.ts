import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { PHONE_SEALER, type PhoneSealer } from '../modules/engagement';
import { AesGcmPhoneSealer } from './crypto/aes-gcm-phone-sealer';

/** The waitlist's sealer when WAITLIST_KEY is set; otherwise null, and the list takes nothing (ADR-0022). */
export const phoneSealerFor = (env: Env): PhoneSealer | null => (env.WAITLIST_KEY ? new AesGcmPhoneSealer(env.WAITLIST_KEY) : null);

export const phoneSealerProvider: Provider = { provide: PHONE_SEALER, inject: [ENV], useFactory: phoneSealerFor };
