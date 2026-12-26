import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { AI, type AiPort } from '../modules/ai';
import { AiWithBackup } from './ai.with-backup';
import { AnthropicAdapter } from './anthropic/anthropic.adapter';
import { GeminiAdapter } from './gemini/gemini.adapter';

const geminiFor = (env: Env): AiPort | null => (env.GEMINI_API_KEY ? new GeminiAdapter({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL, carefulModel: env.GEMINI_CAREFUL_MODEL, embedModel: env.GEMINI_EMBED_MODEL }) : null);

/**
 * Gemini when GEMINI_API_KEY is set, with Claude behind it for the daily updates when ANTHROPIC_API_KEY is. Neither: none,
 * and every AI call answers AI_NOT_CONFIGURED (boot never fails for it).
 */
export const aiFor = (env: Env): AiPort | null => {
  const gemini = geminiFor(env);
  return env.ANTHROPIC_API_KEY ? new AiWithBackup(gemini, new AnthropicAdapter({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL })) : gemini;
};

export const aiProvider: Provider = { provide: AI, inject: [ENV], useFactory: aiFor };
