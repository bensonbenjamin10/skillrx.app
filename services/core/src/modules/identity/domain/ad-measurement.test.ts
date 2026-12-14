import { describe, expect, it } from 'vitest';
import { atSignIn, fromMe, maySend, type AdStanding, type NoticeHash } from './ad-measurement';

const hashOf: NoticeHash = (v, surface) => (v === 'n1' ? `hash-${surface}` : null);
const sent = (over: Partial<{ allowed: boolean; touched: boolean; notice: string; app: string }> = {}) => ({ allowed: true, touched: false, notice: 'n1', app: '1.0.0', ...over });

describe('ad measurement at sign-in', () => {
  it('an older build sends nothing: a new account starts off, and an account that exists is left alone', () => {
    const r = atSignIn(undefined, 't1', hashOf);
    expect(r.ifNew).toEqual({ allowed: false, source: 'sign_up', touched: null, noticeVersion: null, noticeHash: null, appVersion: null, termsVersion: 't1' });
    expect(r.turnOff).toBeNull();
    expect(r.unknownNotice).toBeNull();
  });

  it('untouched: a new account starts on, with the words she was shown; an account that exists is never turned on', () => {
    const r = atSignIn(sent(), 't1', hashOf);
    expect(r.ifNew).toEqual({ allowed: true, source: 'sign_up', touched: false, noticeVersion: 'n1', noticeHash: 'hash-signIn', appVersion: '1.0.0', termsVersion: 't1' });
    expect(r.turnOff).toBeNull();
  });

  it('turned off in the notice: a new account starts off, and an account that exists is turned off', () => {
    const r = atSignIn(sent({ allowed: false, touched: true }), 't1', hashOf);
    expect(r.ifNew).toMatchObject({ allowed: false, source: 'sign_up', touched: true, noticeHash: 'hash-signIn' });
    expect(r.turnOff).toMatchObject({ allowed: false, source: 'sign_in', touched: true, noticeVersion: 'n1', termsVersion: 't1' });
  });

  it('a notice this server does not hold can never make a yes, and is named for the log', () => {
    const on = atSignIn(sent({ notice: 'n9' }), 't1', hashOf);
    expect(on.ifNew).toMatchObject({ allowed: false, noticeVersion: 'n9', noticeHash: null });
    expect(on.turnOff).toBeNull();
    expect(on.unknownNotice).toBe('n9');
    // Off is still off, and still turns an account off.
    const off = atSignIn(sent({ notice: 'n9', allowed: false, touched: true }), 't1', hashOf);
    expect(off.ifNew.allowed).toBe(false);
    expect(off.turnOff).toMatchObject({ allowed: false, noticeVersion: 'n9', noticeHash: null });
  });

  it('off without a touch is still off (the value is taken as sent, never guessed up)', () => {
    expect(atSignIn(sent({ allowed: false, touched: false }), 't1', hashOf).ifNew.allowed).toBe(false);
  });
});

describe('ad measurement from Me', () => {
  it('keeps the Me screen’s words, the app version when sent, and no terms version', () => {
    expect(fromMe({ allowed: true, notice: 'n1', app: '1.2.0' }, hashOf)).toEqual({ allowed: true, source: 'me', touched: null, noticeVersion: 'n1', noticeHash: 'hash-me', appVersion: '1.2.0', termsVersion: null });
    expect(fromMe({ allowed: false, notice: 'n1' }, hashOf)).toMatchObject({ allowed: false, appVersion: null });
  });

  it('on under a notice this server does not hold is refused; off is always taken', () => {
    expect(fromMe({ allowed: true, notice: 'n9' }, hashOf)).toBeNull();
    expect(fromMe({ allowed: false, notice: 'n9' }, hashOf)).toMatchObject({ allowed: false, noticeVersion: 'n9', noticeHash: null });
  });
});

describe('may an event be sent', () => {
  const on: AdStanding = { allowed: true, onSince: new Date('2026-12-14T10:00:00Z'), onSource: 'sign_up', noticeEvents: ['sign_up', 'payment'], pendingDeletion: false, admin: false };
  const after = new Date('2026-12-14T10:00:01Z');

  it('yes: on, the event happened after she turned it on, and her notice names it', () => {
    expect(maySend(on, 'payment', after)).toBe(true);
  });

  it('the sign-up: sent when she has been on since the account was made, though the account is dated a moment before its row', () => {
    const accountMade = new Date(on.onSince!.getTime() - 2);
    expect(maySend(on, 'sign_up', accountMade)).toBe(true);
    // Turned off and on again later (from Me): the sign-up is from before her latest turn-on.
    expect(maySend({ ...on, onSource: 'me' }, 'sign_up', accountMade)).toBe(false);
    expect(maySend({ ...on, noticeEvents: ['payment'] }, 'sign_up', accountMade)).toBe(false);
  });

  it('never for an event from before she turned it on', () => {
    expect(maySend(on, 'payment', new Date('2026-12-14T09:59:59Z'))).toBe(false);
  });

  it('never for an event her notice did not name', () => {
    expect(maySend(on, 'refund', after)).toBe(false);
    expect(maySend({ ...on, noticeEvents: [] }, 'payment', after)).toBe(false);
  });

  it('never while off, waiting to be deleted, or for an admin', () => {
    expect(maySend({ ...on, allowed: false, onSince: null }, 'payment', after)).toBe(false);
    expect(maySend({ ...on, onSince: null }, 'payment', after)).toBe(false);
    expect(maySend({ ...on, pendingDeletion: true }, 'payment', after)).toBe(false);
    expect(maySend({ ...on, admin: true }, 'payment', after)).toBe(false);
  });
});
