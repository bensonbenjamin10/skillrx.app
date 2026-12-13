import type { ExecutionContext } from '@nestjs/common';
import { WEBSITE_KEY_HEADER } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { WebsiteKeyGuard } from './website-key.guard';

const KEY = 'a'.repeat(40);
const NEXT = 'b'.repeat(40);
const sent = (value: unknown): ExecutionContext => ({ switchToHttp: () => ({ getRequest: () => ({ headers: value === undefined ? {} : { [WEBSITE_KEY_HEADER]: value } }) }) }) as unknown as ExecutionContext;
const code = (guard: WebsiteKeyGuard, value: unknown): string => {
  try {
    return guard.canActivate(sent(value)) ? 'in' : 'out';
  } catch (e) {
    return (e as { code: string }).code;
  }
};

describe("the website's key", () => {
  it('lets in either accepted key, whole and exact, and nothing else', () => {
    const guard = new WebsiteKeyGuard({ WEBSITE_API_KEY: [KEY, NEXT] });
    expect([KEY, NEXT].map((k) => code(guard, k))).toEqual(['in', 'in']);
    for (const wrong of [undefined, '', KEY.slice(1), `${KEY}a`, KEY.toUpperCase(), `${KEY},${NEXT}`, [KEY], ['x', KEY]]) expect(code(guard, wrong), String(wrong)).toBe('UNAUTHENTICATED');
  });
  it('with no key set the route is off, whatever is sent', () => {
    const guard = new WebsiteKeyGuard({ WEBSITE_API_KEY: [] });
    expect([undefined, '', KEY].map((k) => code(guard, k))).toEqual(['DEPENDENCY_UNAVAILABLE', 'DEPENDENCY_UNAVAILABLE', 'DEPENDENCY_UNAVAILABLE']);
  });
});
