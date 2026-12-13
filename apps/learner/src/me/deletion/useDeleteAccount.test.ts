import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../reader/model', () => ({ newAttemptId: () => 'id' }));
vi.mock('../../session/context', () => ({ useSession: () => ({}) }));
vi.mock('../../network/status', () => ({ network: { online: () => true } }));
vi.mock('../../onboarding/errors', () => ({ onboardingError: () => 'x' }));

const { askEnd, ASK_FAILED, ASK_OFFLINE } = await import('./useDeleteAccount');
const err = (code: ConstructorParameters<typeof ApiCallError>[0], status = 400) => new ApiCallError(code, code, status, null);

describe('what a failed ask means', () => {
  it('an admin account is refused: the strip', () => expect(askEnd(err('ACCOUNT_HAS_DUTIES', 409), true, '2027-01-12', true)).toEqual({ kind: 'duties' }));
  it('already deleted: gone', () => expect(askEnd(err('ACCOUNT_DELETED', 410), true, '2027-01-12', true)).toEqual({ kind: 'gone' }));
  it('"not signed in" after an ask was sent: the first ask went through', () =>
    expect(askEnd(err('UNAUTHENTICATED', 401), true, '2027-01-12', true)).toEqual({ kind: 'asked', dueOn: '2027-01-12' }));
  it('"not signed in" before anything was sent is a failure', () => expect(askEnd(err('UNAUTHENTICATED', 401), false, '2027-01-12', true)).toEqual({ kind: 'failed', message: ASK_FAILED }));
  it('offline and nothing sent: nothing has changed', () => expect(askEnd(err('NETWORK', 0), false, '2027-01-12', false)).toEqual({ kind: 'failed', message: ASK_OFFLINE }));
  it('a lost answer never claims nothing changed', () => {
    expect(askEnd(err('NETWORK', 0), true, '2027-01-12', false)).toEqual({ kind: 'failed', message: ASK_FAILED });
    expect(askEnd(err('TIMEOUT', 0), true, '2027-01-12', true)).toEqual({ kind: 'failed', message: ASK_FAILED });
    expect(askEnd(err('INTERNAL', 500), true, '2027-01-12', true)).toEqual({ kind: 'failed', message: ASK_FAILED });
    expect(askEnd(new Error('x'), true, '2027-01-12', true)).toEqual({ kind: 'failed', message: ASK_FAILED });
  });
});
