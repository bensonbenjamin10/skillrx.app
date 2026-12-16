import { afterEach, describe, expect, it, vi } from 'vitest';
import { logCode, logLine } from './log';

const g = globalThis as { nativeLoggingHook?: unknown; __DEV__?: boolean };

describe('typed codes reach the device log in a release build (R1-167 device check)', () => {
  afterEach(() => {
    delete g.nativeLoggingHook;
    delete g.__DEV__;
    vi.restoreAllMocks();
  });
  it('a line is the code, then its detail', () => {
    expect(logLine('READER_PEN_NO_BLOCK')).toBe('READER_PEN_NO_BLOCK');
    expect(logLine('READER_INK_SKIPPED', 2)).toBe('READER_INK_SKIPPED 2');
    expect(logLine('READER_PEN_SYNC_FAILED', { code: 'NETWORK' })).toBe('READER_PEN_SYNC_FAILED {"code":"NETWORK"}');
  });
  it('a release build writes it to the platform log as a warning', () => {
    const native = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    g.__DEV__ = false;
    g.nativeLoggingHook = native;
    logCode('READER_PEN_STROKE_FAILED', 'TypeError');
    expect(native).toHaveBeenCalledWith('READER_PEN_STROKE_FAILED TypeError', 2);
    expect(warn).not.toHaveBeenCalled();
  });
  it('development (or no platform log) warns on the console', () => {
    const native = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    g.__DEV__ = true;
    g.nativeLoggingHook = native;
    logCode('READER_INK_SETTLE_DROPPED');
    expect(warn).toHaveBeenCalledWith('READER_INK_SETTLE_DROPPED');
    expect(native).not.toHaveBeenCalled();
  });
});
