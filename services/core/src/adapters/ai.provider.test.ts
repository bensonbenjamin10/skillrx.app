import { describe, expect, it } from 'vitest';
import { loadEnv } from '../config/env';
import { aiFor } from './ai.provider';
import { AiWithBackup } from './ai.with-backup';
import { GeminiAdapter } from './gemini/gemini.adapter';

const base = { DATABASE_URL: 'postgres://x/y', JWT_SECRET: 's'.repeat(32), APP_ENV: 'local' };

describe('aiFor', () => {
  it('is Gemini on the default model when keyed, and none without a key or with a placeholder', () => {
    const env = loadEnv({ ...base, GEMINI_API_KEY: 'g' });
    expect(env.GEMINI_MODEL).toBe('gemini-3.8-flash');
    expect(aiFor(env)).toBeInstanceOf(GeminiAdapter);
    expect(aiFor(loadEnv(base))).toBeNull();
    expect(aiFor(loadEnv({ ...base, GEMINI_API_KEY: 'REPLACE_ME' }))).toBeNull();
  });
  it('puts Claude behind Gemini when that key is set too, and a placeholder is no key', () => {
    const env = loadEnv({ ...base, GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' });
    expect(env.ANTHROPIC_MODEL).toBe('claude-opus-5-6');
    expect(aiFor(env)).toBeInstanceOf(AiWithBackup);
    for (const none of ['', ' ', 'REPLACE_ME']) expect(aiFor(loadEnv({ ...base, GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: none }))).toBeInstanceOf(GeminiAdapter);
    expect(() => loadEnv({ ...base, ANTHROPIC_MODEL: 'gemini-4-neon' })).toThrow(/ANTHROPIC_MODEL/);
  });
  it('takes a model code and refuses anything else', () => {
    expect(loadEnv({ ...base, GEMINI_MODEL: 'gemini-3.6-flash' }).GEMINI_MODEL).toBe('gemini-3.6-flash');
    expect(() => loadEnv({ ...base, GEMINI_MODEL: '../x?key=1' })).toThrow(/GEMINI_MODEL/);
    expect(loadEnv({ ...base, GEMINI_CAREFUL_MODEL: '' }).GEMINI_CAREFUL_MODEL).toBeUndefined();
    expect(loadEnv({ ...base, GEMINI_CAREFUL_MODEL: 'gemini-4-neon' }).GEMINI_CAREFUL_MODEL).toBe('gemini-4-neon');
  });
  it('embeds with gemini-embedding-001 unless the env names another embedding model', () => {
    expect(loadEnv(base).GEMINI_EMBED_MODEL).toBe('gemini-embedding-001');
    expect(loadEnv({ ...base, GEMINI_EMBED_MODEL: 'gemini-embedding-002' }).GEMINI_EMBED_MODEL).toBe('gemini-embedding-002');
    expect(() => loadEnv({ ...base, GEMINI_EMBED_MODEL: 'x/../y' })).toThrow(/GEMINI_EMBED_MODEL/);
  });
});
