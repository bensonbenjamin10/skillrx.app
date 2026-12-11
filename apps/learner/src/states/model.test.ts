import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { errorBody, isNetworkError, loadFailureOf } from './failure';
import { readerBanner } from './model';

const err = (code: ConstructorParameters<typeof ApiCallError>[0], trace: string | null = null) => new ApiCallError(code, 'x', 0, trace);

describe('shared states', () => {
  it('calls a call with no answer offline only when the device has no network', () => {
    expect(loadFailureOf(err('NETWORK'), false)).toEqual({ kind: 'offline' });
    expect(loadFailureOf(err('TIMEOUT'), false)).toEqual({ kind: 'offline' });
    expect(loadFailureOf(err('NETWORK'), true)).toEqual({ kind: 'other', cause: 'unreachable', ref: null });
    expect(isNetworkError(err('TIMEOUT'))).toBe(true);
    expect(isNetworkError(new Error('x'))).toBe(false);
  });
  it('reads a withdrawn topic as not found and anything else as an error with its ref', () => {
    expect(loadFailureOf(err('NOT_FOUND'), true)).toEqual({ kind: 'notFound' });
    expect(loadFailureOf(err('INTERNAL', 'abcdef123456'), true)).toEqual({ kind: 'other', cause: 'server', ref: 'abcdef12' });
    expect(loadFailureOf(err('INTERNAL'), true)).toEqual({ kind: 'other', cause: 'server', ref: null });
    expect(loadFailureOf(new Error('boom'), true)).toEqual({ kind: 'other', cause: 'app', ref: null });
    expect(errorBody({ cause: 'server', ref: 'abcdef12' })).toBe('Something went wrong on our side. Try again. (Ref abcdef12)');
    expect(errorBody({ cause: 'server', ref: null })).toBe('Something went wrong on our side. Try again.');
    expect(errorBody({ cause: 'unreachable', ref: null })).toBe("We couldn't reach SkillRx just now. Try again.");
    expect(errorBody({ cause: 'app', ref: null })).toBe('Something went wrong. Try again.');
  });
  it('shows the offline reading card only offline, with the answers waiting to sync', () => {
    expect(readerBanner(true, 3)).toBeNull();
    expect(readerBanner(false, 0)).toEqual({ title: "You're offline", body: "This note stays open. Your answers sync when you're back; explanations need a connection." });
    expect(readerBanner(false, 3)?.chip).toBe('3 answers waiting to sync');
    expect(readerBanner(false, 1)?.chip).toBe('1 answer waiting to sync');
  });
});

describe('offline words', () => {
  it('reads a call with no answer as offline on every platform, with one set of words', async () => {
    const { readsOffline } = await import('./failure');
    const { OFFLINE_COPY } = await import('./copy');
    expect(readsOffline({ kind: 'offline' })).toBe(true);
    expect(readsOffline({ kind: 'other', cause: 'unreachable', ref: null })).toBe(true);
    expect(readsOffline({ kind: 'other', cause: 'server', ref: null })).toBe(false);
    expect(OFFLINE_COPY).toEqual({ title: "You're offline", body: "Check your connection. Nothing you've done is lost.", action: 'Try again' });
  });
});
