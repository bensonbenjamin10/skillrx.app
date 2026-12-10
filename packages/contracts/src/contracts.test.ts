import { describe, expect, it } from 'vitest';
import { ApiError, HealthResponse, routes } from './index';

describe('contracts', () => {
  it('every route path is versioned and unique', () => {
    const all = Object.values(routes).flatMap((ctx) => Object.values(ctx));
    expect(all.every((r) => r.path.startsWith('/v1/'))).toBe(true);
    expect(new Set(all.map((r) => `${r.method} ${r.path}`)).size).toBe(all.length);
  });
  it('rejects an error without a typed code', () => {
    expect(ApiError.safeParse({ error: { code: 'OOPS', message: 'x', traceId: 't' } }).success).toBe(false);
  });
  it('parses a health response', () => {
    expect(HealthResponse.parse({ status: 'ok', database: 'up', version: '0.0.0' }).database).toBe('up');
  });
});

describe('indianMobileToE164', () => {
  it('accepts the ways people type a mobile number', async () => {
    const { indianMobileToE164 } = await import('./index');
    for (const t of ['98765 43210', '9876543210', '+91 98765-43210', '09876543210', '919876543210', '+919876543210'])
      expect(indianMobileToE164(t)).toBe('+919876543210');
  });
  it('refuses landlines, short numbers and trunk-prefixed variants of +91', async () => {
    const { indianMobileToE164 } = await import('./index');
    for (const t of ['2212345678', '98765', '+91 0987654321', 'abc', '']) expect(indianMobileToE164(t)).toBeNull();
  });
  it('formats a number for display', async () => {
    const { formatIndianMobile } = await import('./index');
    expect(formatIndianMobile('+919876543210')).toBe('+91 98765 43210');
  });
});
