import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.4.0 (52)' } } }));

describe('the app version sent with her choice', () => {
  it('sends a version the server takes, and "unknown" for one it would refuse', async () => {
    const { appLabel, APP_VERSION } = await import('./appVersion');
    expect(appLabel('1.4.0')).toBe('1.4.0');
    expect(appLabel('1.4.0+52')).toBe('1.4.0+52');
    expect(appLabel('1.4.0 (52)')).toBe('unknown');
    expect(appLabel('')).toBe('unknown');
    expect(appLabel(undefined)).toBe('unknown');
    expect(appLabel('x'.repeat(41))).toBe('unknown');
    expect(APP_VERSION).toBe('unknown');
  });
});
