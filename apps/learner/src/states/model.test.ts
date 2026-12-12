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
    expect(errorBody({ cause: 'unreachable', ref: null })).toBe("Nothing you’ve done is lost.");
    expect(errorBody({ cause: 'app', ref: null })).toBe('Something went wrong. Try again.');
  });
  it('shows the offline reading card only offline, with the answers waiting to sync', () => {
    expect(readerBanner(true, 3)).toBeNull();
    expect(readerBanner(false, 0)).toEqual({ title: "You’re offline", body: "This note stays open. Your answers sync when you’re back; explanations need a connection." });
    expect(readerBanner(false, 3)?.chip).toBe('3 answers waiting to sync');
    expect(readerBanner(false, 1)?.chip).toBe('1 answer waiting to sync');
  });
});

describe('offline words', () => {
  it('says "offline" only for a device that reports no network; SkillRx not answering is "Can\'t reach SkillRx"', async () => {
    const { noAnswerCopy } = await import('./failure');
    const { OFFLINE_COPY, UNREACHABLE_COPY, offlineCopyFor } = await import('./copy');
    expect(noAnswerCopy({ kind: 'offline' })).toBe(OFFLINE_COPY);
    expect(noAnswerCopy({ kind: 'other', cause: 'unreachable', ref: null })).toBe(UNREACHABLE_COPY);
    expect(noAnswerCopy({ kind: 'other', cause: 'server', ref: null })).toBeNull();
    expect(noAnswerCopy({ kind: 'notFound' })).toBeNull();
    expect(UNREACHABLE_COPY).toEqual({ title: "Can’t reach SkillRx right now", body: "Nothing you’ve done is lost.", action: 'Try again' });
    // The web (the browser reports the network) says offline as fact; native, where it is inferred, never does.
    expect(OFFLINE_COPY).toEqual({ title: "You’re offline", body: "Check your connection. Nothing you’ve done is lost.", action: 'Try again' });
    expect(offlineCopyFor(false)).toBe(UNREACHABLE_COPY);
  });
  it("Today’s status line says offline only where the device reports it", async () => {
    const { offlineTodayFor } = await import('./copy');
    expect(offlineTodayFor(true).line).toBe('Offline. Showing your last plan.');
    expect(offlineTodayFor(false).line).toBe('Can’t reach SkillRx. Showing your last plan.');
  });
  it('the Library and the Path say the same in whole sentences, and a failed refresh names what is still shown', async () => {
    const { offlineLibraryFor, STALE_LIBRARY, STALE_PATH } = await import('./copy');
    expect(offlineLibraryFor(true).line).toBe('Offline. Showing your last list.');
    expect(offlineLibraryFor(false).line).toBe('Can’t reach SkillRx. Showing your last list.');
    expect(STALE_LIBRARY.line).toBe('Couldn’t refresh. Showing your last list.');
    expect(STALE_PATH.line).toBe('Couldn’t refresh. Showing your last plan.');
  });
  it('onboarding words follow the same split', async () => {
    const { onboardingError, OFFLINE, UNREACHABLE } = await import('../onboarding/errors');
    expect(onboardingError(err('NETWORK'), false)).toBe(OFFLINE);
    expect(onboardingError(err('TIMEOUT'), true)).toBe(UNREACHABLE);
    expect(UNREACHABLE).toBe("Can’t reach SkillRx right now. Nothing you’ve done is lost.");
  });
});
