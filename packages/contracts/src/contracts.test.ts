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
