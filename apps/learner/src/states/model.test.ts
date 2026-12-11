import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { errorBody, isNetworkError, loadFailureOf } from './failure';
import { readerBanner } from './model';

const err = (code: ConstructorParameters<typeof ApiCallError>[0], trace: string | null = null) => new ApiCallError(code, 'x', 0, trace);

describe('shared states', () => {
  it('calls a call with no answer offline only when the device has no network', () => {
    expect(loadFailureOf(err('NETWORK'), false)).toEqual({ kind: 'offline' });
    expect(loadFailureOf(err('TIMEOUT'), false)).toEqual({ kind: 'offline' });
    expect(loadFailureOf(err('NETWORK'), true)).toEqual({ kind: 'other', ref: null });
    expect(isNetworkError(err('TIMEOUT'))).toBe(true);
    expect(isNetworkError(new Error('x'))).toBe(false);
  });
  it('reads a withdrawn topic as not found and anything else as an error with its ref', () => {
    expect(loadFailureOf(err('NOT_FOUND'), true)).toEqual({ kind: 'notFound' });
    expect(loadFailureOf(err('INTERNAL', 'abcdef123456'), true)).toEqual({ kind: 'other', ref: 'abcdef12' });
    expect(loadFailureOf(new Error('boom'), true)).toEqual({ kind: 'other', ref: null });
    expect(errorBody({ ref: 'abcdef12' })).toBe('Something went wrong on our side. Try again. (Ref abcdef12)');
    expect(errorBody({ ref: null })).toBe("We couldn't reach SkillRx just now. Try again.");
  });
  it('shows the offline reading card only offline, with the answers waiting to sync', () => {
    expect(readerBanner(true, 3)).toBeNull();
    expect(readerBanner(false, 0)).toEqual({ title: "You're offline. This note stays open on this device.", body: "Answers sync when you're back. Explanations need a connection." });
    expect(readerBanner(false, 3)?.chip).toBe('3 answers waiting to sync');
    expect(readerBanner(false, 1)?.chip).toBe('1 answer waiting to sync');
  });
});
