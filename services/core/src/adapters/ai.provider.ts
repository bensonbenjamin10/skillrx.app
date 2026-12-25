import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { AI, type AiPort } from '../modules/ai';
import { GeminiAdapter } from './gemini/gemini.adapter';

/** Gemini when GEMINI_API_KEY is set; else none, and every AI call answers AI_NOT_CONFIGURED (boot never fails for it). */
export const aiFor = (env: Env): AiPort | null => (env.GEMINI_API_KEY ? new GeminiAdapter({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL, carefulModel: env.GEMINI_CAREFUL_MODEL, embedModel: env.GEMINI_EMBED_MODEL }) : null);

export const aiProvider: Provider = { provide: AI, inject: [ENV], useFactory: aiFor };
