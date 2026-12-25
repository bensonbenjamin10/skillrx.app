import { describe, expect, it } from 'vitest';
import { partFrom, showFrom, showParams } from './params';

describe('the Library URL', () => {
  it('reads and writes the filter', () => {
    expect(showFrom({ show: 'to-read', hy: '1' })).toEqual({ pick: 'toRead', hy: true, short: false });
    expect(showFrom({ show: 'read' })).toEqual({ pick: 'read', hy: false, short: false });
    expect(showFrom({ show: 'nonsense', hy: 'yes' })).toEqual({ pick: 'all', hy: false, short: false });
    expect(showFrom({ short: '1' })).toEqual({ pick: 'all', hy: false, short: true });
    expect(showParams({ pick: 'all', hy: false, short: false })).toEqual({});
    expect(showParams({ pick: 'toRead', hy: true, short: false })).toEqual({ show: 'to-read', hy: '1' });
    for (const s of [{ pick: 'read', hy: true, short: false }, { pick: 'all', hy: true, short: true }, { pick: 'toRead', hy: false, short: true }] as const) expect(showFrom(showParams(s))).toEqual(s);
  });
  it('reads a part number', () => {
    expect(partFrom('5')).toBe(5);
    expect(partFrom('0')).toBe(0);
    expect(partFrom(['12'])).toBe(12);
    expect(partFrom('5a')).toBeNull();
    expect(partFrom(undefined)).toBeNull();
    expect(partFrom('1234')).toBeNull();
    // As the server reads it: a leading zero is no part.
    expect(partFrom('05')).toBeNull();
  });
});
