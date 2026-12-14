import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { VOICES, type Voices } from '../modules/content';
import { DevVoice } from './dev/dev-voice.adapter';

/**
 * Listen's voices (R1-25, ADR-0028). P2a binds only the local dev voice (DEV_VOICE=true with APP_ENV=local; env.ts
 * refuses it elsewhere). The Standard voice's vendor (Google Text-to-Speech) comes with P2b and a teacher's voice
 * (ElevenLabs) with P3; until then each is null, the manifest says `unavailable`, and boot never fails for it.
 */
export const voicesFor = (env: Env): Voices => ({
  standard: env.DEV_VOICE && env.APP_ENV === 'local' ? new DevVoice() : null,
  teacher: null,
});

export const voicesProvider: Provider = { provide: VOICES, inject: [ENV], useFactory: voicesFor };
