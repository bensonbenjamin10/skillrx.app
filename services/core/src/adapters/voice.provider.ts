import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { VOICES, type Voices } from '../modules/content';
import { DevVoice } from './dev/dev-voice.adapter';
import { GoogleTtsVoice } from './google-tts/google-tts.adapter';

/**
 * Listen's voices (R1-25, ADR-0028). The Standard voice is Google Text-to-Speech when GOOGLE_TTS_API_KEY and
 * GOOGLE_TTS_VOICE are set (placeholders count as unset, env.ts); else, locally, the dev voice with DEV_VOICE=true
 * (env.ts refuses it elsewhere); else none, the manifest says `unavailable`, and boot never fails for it. A real key
 * wins over the dev voice. A teacher's voice (ElevenLabs) comes with P3.
 */
export const voicesFor = (env: Env): Voices => ({
  standard:
    env.GOOGLE_TTS_API_KEY && env.GOOGLE_TTS_VOICE
      ? new GoogleTtsVoice({ apiKey: env.GOOGLE_TTS_API_KEY, voice: env.GOOGLE_TTS_VOICE, speakingRate: env.GOOGLE_TTS_SPEAKING_RATE })
      : env.DEV_VOICE && env.APP_ENV === 'local'
        ? new DevVoice()
        : null,
  teacher: null,
});

export const voicesProvider: Provider = { provide: VOICES, inject: [ENV], useFactory: voicesFor };
