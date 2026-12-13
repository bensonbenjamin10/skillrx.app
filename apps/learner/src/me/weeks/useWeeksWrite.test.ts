import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { failedWrite, noteWritten, WEEKS_FAILED, WEEKS_MOVED, WEEKS_OFFLINE, writtenVersion } from './useWeeksWrite';

const err = (code: ConstructorParameters<typeof ApiCallError>[0], status: number) => new ApiCallError(code, 'x', status, null);

describe('a failed write to Your weeks', () => {
  it('reads again when the settings moved or what was first is gone', () => {
    expect(failedWrite(err('PLAN_CHANGED', 409), true)).toEqual({ text: WEEKS_MOVED, reread: true });
    expect(failedWrite(err('WEEKS_STALE', 409), true)).toEqual({ text: WEEKS_MOVED, reread: true });
  });

  it('says offline only when the device has no network', () => {
    expect(failedWrite(err('NETWORK', 0), false)).toEqual({ text: WEEKS_OFFLINE, reread: false });
    expect(failedWrite(err('NETWORK', 0), true)).toEqual({ text: WEEKS_FAILED, reread: false });
    expect(failedWrite(err('NEEDS_SUBSCRIPTION', 402), true)).toEqual({ text: WEEKS_FAILED, reread: false });
    expect(failedWrite(new Error('boom'), true)).toEqual({ text: WEEKS_FAILED, reread: false });
  });
});

describe('the last version written', () => {
  it('is kept per doctor and only moves forward', () => {
    expect(writtenVersion('a')).toBe(-1);
    noteWritten('a', 4);
    noteWritten('a', 3);
    expect(writtenVersion('a')).toBe(4);
    expect(writtenVersion('b')).toBe(-1);
    expect(writtenVersion(undefined)).toBe(-1);
  });
});
