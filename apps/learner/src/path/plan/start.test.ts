import { describe, expect, it } from 'vitest';
import { keptQuery, startOf, startParams } from './start';

describe('Plan with Rx’s address', () => {
  it('a start goes into Today’s address and comes back the same', () => {
    for (const s of [{ kind: 'days' }, { kind: 'first' }, { kind: 'row', from: '2026-12-25', to: '2026-12-26' }] as const) expect(startOf(startParams(s))).toEqual(s);
  });
  it('the Path tab’s old address keeps Plan with Rx’s words and nothing else (ADR-0036)', () => {
    expect(keptQuery({ plan: '1', from: '2026-12-25', to: '2026-12-26' })).toEqual({ plan: '1', from: '2026-12-25', to: '2026-12-26' });
    expect(keptQuery({ goal: '1', other: 'x' })).toEqual({ goal: '1' });
    expect(keptQuery({ plan: ['1', '2'] })).toEqual({});
    expect(keptQuery({})).toEqual({});
  });
});
